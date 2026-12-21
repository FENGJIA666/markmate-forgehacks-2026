# Markmate

A child can know that 12 oranges should be divided into 3 equal shares and still write a sign a computer has never seen. Markmate separates those two problems.

## Start in a browser

Extract the archive first. Open `index.html` in a modern browser. The page loads local files, uses no remote scripts, makes no network requests and needs no API key or installation. There are eight math stories. The artwork sets the scene. The numbers in each story define the problem.

1. In Market day, draw a forward slash on the dotted pad, or choose **Try a handwritten slash** for a sample trace. Select **Read my sign**. The starting model has only seen division drawn with dots and a bar.
2. Select **Divide** and then **Teach ÷ and check**. A correction adds an example to the model. **Just check this answer** skips training.
3. Select **Next story**, draw a similar slash, and read it again. The model can now recognize a slash as division. If you disagree, choose **I meant another sign**. If you agree, choose **Yes, check my math**.
4. Try that same mark on Jam session. Its shape still means division to the model, even though this story needs multiplication. Confirm it to get a hint for this particular problem.
5. Remove your example from **Model lab**, or reload the page. Restarting the practice book alone keeps learned marks.

Mouse, touch and pen all work on the pad. **Type** gives a drawing-free alternative. Tab to Type, press Enter, then use +, -, * or / to answer. Tab and Enter also work on the sign buttons. Typing skips recognition and never adds a training case.

## What changes after a correction

The nearest-neighbor recognizer in `model.js` starts with six constructed variants of each of four signs. It centers the ink and rescales the longest dimension while retaining the aspect ratio. A sampled soft stroke on a 24 × 24 grid produces a unit-length feature vector. Retracing a line does not increase its weight. Short isolated marks get extra weight to preserve the dots in division. When two tightly spaced dots straddle the middle of a horizontal bar, the classifier spreads them apart on its internal grid. The original handwriting stays unchanged.

The score for each sign is the largest cosine similarity to a labeled example of that sign. It is a similarity, not a probability. The model asks the writer when the best score falls below 0.785 or the first two scores are less than 0.045 apart. Very small marks need a redraw. New examples compete with the defaults immediately. Even identical traces with conflicting labels can lead to an abstention. Deletion recomputes the candidate set for the next prediction.

The classifier receives only the pen strokes. The story text, numbers and expected operator are never features. A separate check in `practice.js` responds to the sign the learner confirms. A recognition query by itself never counts as a math attempt.

## Reproduce the experiment

Select **Model lab → Run synthetic test**. The test builds a separate model and measures performance on the same 432 generated paths across three conditions. This does not read or change your own sketches. With Node.js 22, the following optional commands also run offline in the extracted directory.

```sh
node bench.js
node test.cjs
```

| Generated writing | Before teaching | After one labeled slash | After removing it |
| --- | --- | --- | --- |
| 288 familiar signs | 229 right, 59 asked | 229 right, 59 asked | 229 right, 59 asked |
| 72 division slashes | 72 asked | 68 right, 4 asked | 72 asked |
| 72 equals signs outside this vocabulary | 72 asked | 72 asked | 72 asked |

None of these generated cases received a wrong committed prediction. Asking is counted separately even when the label was known to the test script. The slash used for training is a straight two-point stroke, separate from the test set. The test generator in `bench.js` uses seed 73655, with translation, independent axis scaling, small rotations, curvature, point noise and pen direction changes. The model and thresholds were adjusted using a separate development seed, 412. Both seeds use the same generator family. The results measure that generator, not recognition accuracy on real handwriting. The tests also check malformed and tiny inputs, conflicting examples, removal and the 32-example cap.

## Limits and privacy

Markmate is a practice prototype. It recognizes four operations and relies on the writer to confirm or correct a reading. Visually similar marks can confuse it. A wrong teaching label can affect later readings. Remove that example to undo it. The pad accepts up to 12 strokes per symbol and 800 sampled points per stroke. The recognizer can retain 32 additional examples in the current tab. It does not store names, upload work or use browser storage. Reloading erases the session. The lessons and hints are authored examples. No children, schools or classrooms have tested the tool, and it does not measure learning gains.

## Credits

Built as a new AI + Education entry for ForgeHacks December 2026. OpenAI Codex assisted with the concept, local classifier, examples, interface, original inline SVG artwork, copy, test programs, and demo production. The classifier runs entirely in JavaScript without a hosted AI service. No third-party datasets, pretrained models, fonts, images or libraries are bundled. The browser uses local system fonts. Browser automation was used for verification and demonstration.
