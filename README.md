# DICOM File Webviewer

A lightweight web DICOM viewer that runs fully in the browser using Cornerstone.

## Features

- Upload local `.dcm` files via file picker or drag-and-drop.
- Render DICOM image pixels in a viewport.
- Show core metadata (patient name/id, study date, modality, rows/columns, series description).
- Deployable to Render as a Docker web service.

## Local run

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open `http://localhost:5000`.

## Docker run

```bash
docker build -t dicom-webviewer .
docker run --rm -p 10000:10000 -e PORT=10000 dicom-webviewer
```

Then open `http://localhost:10000`.

## Render deployment

1. Push this repo to GitHub.
2. Create a new **Web Service** on Render.
3. Select **Deploy an existing Dockerfile**.
4. (Optional) Include `render.yaml` for Blueprint-based setup.

Render sets the `PORT` environment variable automatically and the container command uses it.
