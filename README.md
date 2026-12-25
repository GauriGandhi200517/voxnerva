# <img src="icon.svg" width="40" height="40" alt="VoxNerva reflected voice logo"> VoxNerva
### Find your voice. Own your interview.

A browser-first rehearsal workspace for students and job seekers, **designed by Gauri Gandhi**. Practice deliberately, listen back, review your words, and retry with actionable observations—not hiring predictions.

🌐 [**Open the live application**](https://gaurigandhi200517.github.io/voxnerva/)

## ✨ What you can do
- **28 practice questions** across AI/ML, Software Development, Data Analyst, and HR/Fresher tracks, plus custom questions and self-review checklists.
- **Record your own speech** (up to 2 minutes) or select a short local speech audio file (up to 25 MB). The microphone starts only when you request it.
- **Private local AI transcription** using the English Whisper tiny ONNX model in a Web Worker, with editable draft text.
- **Manual practice** by typing or pasting your answer, even if you cannot use a microphone or model.
- **Observe** confirmed-text word count, recognized filler terms, adjacent repetitions, and words per minute with a known duration. Compare against the previous take for the same question.
- **Behavioral practice** with a STAR checklist and structured self-review; no invented results or automated technical grading.
- **Optional experimental local interview coach** using SmolLM2-360M-Instruct. It sees typed questions and the selected interview prompt; inclusion of up to the first 1,800 characters of a confirmed transcript requires a per-message checkbox; recent chat messages remain in this tab until Clear chat. No audio or remote inference. The small model may produce generic, inaccurate, or role-confused replies; the curated checklist and text metrics are the dependable core practice features.
- **Eight studio palettes**, grouped into four dark themes (Canopy, Aurora, Ocean Night, Plum Noir) and four light themes (Daylight, Rose Quartz, Matcha Mist, Warm Sand). Your choice is remembered locally; changing it does not interrupt a practice session.

The original reflected-voice mark folds a waveform into a V, for the logo, browser icon, and studio hero.

## 🔒 Local-first design
- Audio and transcripts are held in memory in your tab, never automatically sent to an inference service or stored in browser storage. The theme preference alone is saved locally.
- Transcription requires an initial download of approximately 41 MB of model weights, plus the runtime and tokenizer files. Your browser may cache the assets. Fixed-version static model assets arrive from Hugging Face and the runtime from jsDelivr. Audio is passed to Whisper only after loading. The independent coach downloads approximately 365 MB of model weights plus runtime/tokenizer only on first use. No API key or account required.
- Microphone tracks stop when recording ends, when you delete audio, or when the recording tab is hidden. Select Delete audio to remove the clip and revoke its playback URL; Clear session removes the transcript, chat, prior metrics and active model workers as well. A reload clears the practice session.
- Recognition depends on browser/device resources and speech recording quality. English only. Whisper can mishear words and omit filler sounds. Always edit and confirm your transcript. Word metrics include pauses for recorded or uploaded clips; do not infer tone, accent, emotional state, competence, or employability from these measurements.
- The original sample text and illustrative duration are not a real recorded interview.

## 🧠 Tech stack
HTML5, CSS, JavaScript ES modules, MediaRecorder, Web Audio API decoding and resampling, [Transformers.js 3.8.1](https://github.com/huggingface/transformers.js), [Whisper tiny English (pinned revision)](https://huggingface.co/Xenova/whisper-tiny.en/tree/79fb389fc764e7c395bd330e9531d9d32ada7049), [SmolLM2-360M-Instruct (pinned revision)](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct/tree/a10cc1512eabd3dde888204e902eca88bddb4951), WASM, Web Workers and GitHub Pages.

### Development
Run the included unit tests with `npm test` using a compatible Node.js version. The downloadable source archive includes the app files at its root; it is a static site that can be served by any local development server or static hosting provider. For microphone use, a secure browser context is needed. No backend is required.

## 📄 Résumé-to-interview preparation (v1.2)

Paste résumé text or select a local TXT or text-based PDF (10 MB, 20 pages). PDF.js is vendored from the project's existing local reader under its Apache 2.0 license; it extracts text only, not OCR. Review and correct extracted text, select up to six exact résumé facts, and confirm. The app creates a deterministic speaking outline for self-introduction, project walkthrough, and skill application using only selected details, with explicit placeholders for missing information. It never invents employers, achievements, names, contributions or metrics. Your role selection tailors the framing. This feature works without downloading any AI models.

## 📌 Creator
**Gauri Gandhi** — AI & Machine Learning enthusiast and developer.

> Practice is progress. The objective is a more concrete, truthful answer—not a score.


Résumé text and confirmed snippets are transient in-tab state. A separate unchecked-by-default one-message opt-in can include up to 1,600 characters of selected facts in the optional local AI coach; the experimental model may err. Clear résumé also clears the coach chat; clearing the session or reloading clears résumé data. No résumé is sent to a remote inference service. Contact-like lines are excluded from selectable facts on a best-effort basis; review all selected snippets yourself.

New source: resume-engine.js, resume.js, pdf.min.mjs, pdf.worker.min.mjs, PDFJS-LICENSE.txt. All existing eight themes and the Reflected Voice logo are retained.
