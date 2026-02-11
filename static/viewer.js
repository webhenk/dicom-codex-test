const imageElement = document.getElementById('dicom-image');
const fileInput = document.getElementById('dicom-file');
const dropZone = document.getElementById('drop-zone');
const statusEl = document.getElementById('status');
const metadataEl = document.getElementById('metadata');

cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
cornerstoneWADOImageLoader.external.dicomParser = dicomParser;
cornerstoneWADOImageLoader.configure({
  useWebWorkers: true,
});
cornerstoneWADOImageLoader.webWorkerManager.initialize({
  maxWebWorkers: Math.min(navigator.hardwareConcurrency || 1, 4),
  startWebWorkersOnDemand: true,
  taskConfiguration: {
    decodeTask: {
      initializeCodecsOnStartup: false,
      usePDFJS: false,
      strict: false,
    },
  },
});

cornerstone.enable(imageElement);

function updateStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? '#fca5a5' : '#cbd5e1';
}

function addMetadataItem(label, value) {
  const row = document.createElement('div');
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');

  dt.textContent = label;
  dd.textContent = value || 'Not available';

  row.appendChild(dt);
  row.appendChild(dd);
  metadataEl.appendChild(row);
}

function renderMetadata(byteArray) {
  metadataEl.innerHTML = '';

  try {
    const dataSet = dicomParser.parseDicom(byteArray);
    addMetadataItem('Patient Name', dataSet.string('x00100010'));
    addMetadataItem('Patient ID', dataSet.string('x00100020'));
    addMetadataItem('Study Date', dataSet.string('x00080020'));
    addMetadataItem('Modality', dataSet.string('x00080060'));
    addMetadataItem('Rows', dataSet.uint16('x00280010')?.toString());
    addMetadataItem('Columns', dataSet.uint16('x00280011')?.toString());
    addMetadataItem('Series Description', dataSet.string('x0008103e'));
  } catch (error) {
    addMetadataItem('Metadata Error', error.message);
  }
}

async function loadDicomFile(file) {
  if (!file) {
    return;
  }

  const imageId = cornerstoneWADOImageLoader.wadouri.fileManager.add(file);

  try {
    updateStatus(`Loading ${file.name}...`);
    const image = await cornerstone.loadAndCacheImage(imageId);
    cornerstone.displayImage(imageElement, image);

    const arrayBuffer = await file.arrayBuffer();
    renderMetadata(new Uint8Array(arrayBuffer));

    updateStatus(`Loaded ${file.name}`);
  } catch (error) {
    updateStatus(`Failed to load DICOM file: ${error.message}`, true);
  }
}

fileInput.addEventListener('change', (event) => {
  loadDicomFile(event.target.files[0]);
});

['dragenter', 'dragover'].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove('drag-over');
  });
});

dropZone.addEventListener('drop', (event) => {
  const [file] = event.dataTransfer.files;
  loadDicomFile(file);
});
