# CampusCart local AI lab (optional)
This is a research pilot using synthetic sample ID images only. The web app works without this service. No real identity decision should be made from the classifier output. It runs on loopback; never bind this service to a public interface.

## Install on Mac
From the extracted CampusCart folder, with Python 3.10–3.12:

```bash
cd ai_service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --host 127.0.0.1 --port 8788 --no-access-log
```

Leave that Terminal running. In a second Terminal, start the web app with `npm run dev` in the CampusCart folder. Open the printed localhost URL (port 5173 or 5174). Use Student pass > Student ID > Camera or Gallery, choose a fictional/sample image, consent to sample-only processing and click Run local AI screening. The first run downloads the pretrained model weights and can take several minutes. The two model pipelines require RAM and disk; CPU inference works but performance varies. The sidecar has not been end-to-end tested with downloaded models in the authoring environment. The image is processed in memory; do not use real IDs.

Optional chatbot: use your existing Ollama installation and model. Start Ollama, then run `ollama pull llama3.1` if not installed. Turn on Use optional local Ollama assistant in the localhost chatbot. The default FAQ assistant works without Ollama. Model outputs may be incorrect; do not use them for payment, verification or legal decisions.

## Models and limitations
- Whole-image experimental classifier: https://huggingface.co/dima806/ai_vs_real_image_detection
- Portrait classifier (only applied to a single detected face crop): https://huggingface.co/dima806/deepfake_vs_real_image_detection

Both model cards caution about dataset age and model drift. Neither has been evaluated on CampusCart student ID scans. Scores reflect a classifier's output, not a probability of document genuineness. Face localization is not identity recognition. No output authorizes, excludes, or verifies a real student. In production, use an institution-authorized verification workflow, OCR/document review, independent fraud signals and manual escalation; test for false positives and current synthetic content.
