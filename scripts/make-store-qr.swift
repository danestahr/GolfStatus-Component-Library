// Draws the store QR codes shown on the authenticator download pages.
// Run again whenever a store link in src/data/twoFactorCopy.js changes:
//   swift scripts/make-store-qr.swift
import CoreImage
import Foundation

let folder = "src/assets/authenticators/qr"
let links = [
  "google-ios": "https://apps.apple.com/us/app/google-authenticator/id388497605",
  "google-android": "https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2&hl=en_US",
  "2fas-ios": "https://apps.apple.com/us/app/2fa-authenticator-2fas/id1217793794",
  "2fas-android": "https://play.google.com/store/apps/details?id=com.twofasapp&hl=en_US",
  "proton-ios": "https://apps.apple.com/us/app/proton-authenticator-2fa/id6741758667",
  "proton-android": "https://play.google.com/store/apps/details?id=proton.android.authenticator&hl=en_US",
]

let context = CIContext()
let detector = CIDetector(ofType: CIDetectorTypeQRCode, context: context, options: nil)!

for (name, link) in links.sorted(by: { $0.key < $1.key }) {
  let filter = CIFilter(name: "CIQRCodeGenerator")!
  filter.setValue(Data(link.utf8), forKey: "inputMessage")
  filter.setValue("M", forKey: "inputCorrectionLevel")
  let image = filter.outputImage!
  let size = Int(image.extent.width)
  var pixels = [UInt8](repeating: 0, count: size * size * 4)
  context.render(image, toBitmap: &pixels, rowBytes: size * 4, bounds: image.extent, format: .RGBA8, colorSpace: CGColorSpaceCreateDeviceRGB())

  var path = ""
  for y in 0..<size {
    for x in 0..<size where pixels[(y * size + x) * 4] < 128 {
      path += "M\(x) \(y)h1v1h-1z"
    }
  }
  // Two modules of white border around the code
  let box = "x=\"-2\" y=\"-2\" width=\"\(size + 4)\" height=\"\(size + 4)\""
  let svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-2 -2 \(size + 4) \(size + 4)\" shape-rendering=\"crispEdges\"><rect \(box) fill=\"#fff\"/><path d=\"\(path)\"/></svg>\n"
  try! svg.write(toFile: "\(folder)/\(name).svg", atomically: true, encoding: .utf8)

  // Read the code back to be sure it holds the right link
  let big = image.transformed(by: CGAffineTransform(scaleX: 10, y: 10))
  let white = CIImage(color: .white).cropped(to: big.extent.insetBy(dx: -40, dy: -40))
  let read = (detector.features(in: big.composited(over: white)).first as? CIQRCodeFeature)?.messageString
  print(name, read == link ? "ok" : "MISMATCH")
}
