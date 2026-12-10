// Decodes QR matrices with macOS CoreImage, an independent decoder, and compares the text.
// Optional tooling (macOS only); tests never need it. Usage:
//   node scripts/qr-samples.mjs | swift scripts/qr-check.swift
import CoreImage
import Foundation

struct Sample: Decodable {
  let name: String, text: String, ecLevel: String, version: Int, mask: Int, rows: [String]
}

let input = FileHandle.standardInput.readDataToEndOfFile()
let samples = try JSONDecoder().decode([Sample].self, from: input)
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: nil,
                          options: [CIDetectorAccuracy: CIDetectorAccuracyHigh])!
let scale = 8, quiet = 4
var failures = 0

for s in samples {
  let px = (s.rows.count + 2 * quiet) * scale
  let ctx = CGContext(data: nil, width: px, height: px, bitsPerComponent: 8, bytesPerRow: 0,
                      space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)!
  ctx.setFillColor(gray: 1, alpha: 1)
  ctx.fill(CGRect(x: 0, y: 0, width: px, height: px))
  ctx.setFillColor(gray: 0, alpha: 1)
  for (y, row) in s.rows.enumerated() {
    for (x, ch) in row.enumerated() where ch == "#" {
      // CoreGraphics has y up; flip so row 0 is at the top.
      ctx.fill(CGRect(x: (x + quiet) * scale, y: px - (y + quiet + 1) * scale, width: scale, height: scale))
    }
  }
  let found = detector.features(in: CIImage(cgImage: ctx.makeImage()!))
    .compactMap { ($0 as? CIQRCodeFeature)?.messageString }
  let ok = found == [s.text]
  if !ok { failures += 1 }
  print("\(ok ? "ok  " : "FAIL") \(s.name) v\(s.version) \(s.ecLevel) mask \(s.mask) \(s.text.utf8.count) bytes"
        + (ok ? "" : " got \(found)"))
}
print("\(samples.count - failures)/\(samples.count) decoded exactly")
exit(failures == 0 ? 0 : 1)
