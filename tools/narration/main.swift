import Foundation
// One model instance for the whole session. Accept a JSON line per phrase, emit
// a JSON line of token durations followed by uncompressed mono float32 samples.
struct Phrase: Decodable {
    var ids:[Int32]
    var style:[Float]
    var rate:Float
}
struct Weights: Decodable { var linear_weights:[Float]; var linear_bias:Float }
let dir = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory:true)
let weights = try JSONDecoder().decode(Weights.self, from: Data(contentsOf: dir.appendingPathComponent("hnsf_weights.json")))
let pipeline = try KokoroPipeline(modelsDirectory: dir.appendingPathComponent("coreml"), linearWeights:weights.linear_weights, linearBias:weights.linear_bias, compiledModelCache:dir.appendingPathComponent("compiled"))
let output = FileHandle.standardOutput
func reply(_ message: [String:Any]) {
    var json = try! JSONSerialization.data(withJSONObject:message)
    json.append(10)
    output.write(json)
}
while let line = readLine() {
    autoreleasepool {
        do {
            let p = try JSONDecoder().decode(Phrase.self,from:Data(line.utf8))
            guard p.style.count == 256 && p.ids.count >= 3 && p.ids.count <= 256 else {
                reply(["error":"bad phrase shape"])
                return
            }
            let r = try pipeline.synthesize(inputIds:p.ids,attentionMask:Array(repeating:1,count:p.ids.count),refS:p.style,speed:p.rate)
            reply(["n":r.audio.count, "frames":r.tokenDurationFrames,"path":[r.durationPath,r.f0Path,r.generatorPath],"wall":r.wallTimeSeconds])
            r.audio.withUnsafeBytes { output.write(Data($0)) }
        } catch { reply(["error":String(describing:error)]) }
    }
}
