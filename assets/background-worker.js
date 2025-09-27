/**
 * PDF Compression Web Worker
 * Configures the Module and then uses importScripts() to synchronously
 * load and execute the Ghostscript script, allowing it to run itself.
 */

self.addEventListener('message', async (event) => {
    // This script now expects the data object directly
    const { psDataURL, pdfSetting } = event.data;
    if (!psDataURL) {
        self.postMessage({ success: false, error: 'No PDF data URL received.' });
        return;
    }

    try {
        const response = await fetch(psDataURL);
        const pdfData = await response.arrayBuffer();
        URL.revokeObjectURL(psDataURL);

        // Define the Module object for Emscripten. This configuration
        // MUST exist in the global scope (self.Module) BEFORE
        // the gs-worker.js script is imported.
        self.Module = {
            print: (text) => console.log('GS stdout:', text),
            printErr: (text) => console.error('GS stderr:', text),
            arguments: [
                '-sDEVICE=pdfwrite',
                '-dCompatibilityLevel=1.4',
                '-dPDFSETTINGS=' + pdfSetting,
                '-DNOPAUSE',
                '-dQUIET',
                '-dBATCH',
                '-sOutputFile=output.pdf',
                'input.pdf',
            ],
            preRun: [() => {
                try {
                    self.Module.FS.writeFile('input.pdf', new Uint8Array(pdfData));
                } catch (e) {
                    self.postMessage({ success: false, error: `Failed to write input file: ${e.message}` });
                }
            }],
            postRun: [() => {
                try {
                    const outputBytes = self.Module.FS.readFile("output.pdf", { encoding: "binary" });
                    const blob = new Blob([outputBytes], { type: "application/pdf" });
                    self.postMessage({ success: true, blob: blob });
                } catch (error) {
                    self.postMessage({ success: false, error: `Failed to read output file: ${error.message}` });
                }
            }],
        };

        // NOW, load and execute the Ghostscript script. It will automatically
        // find self.Module and call its own run()/main() function.
        importScripts('gs-worker.js');

    } catch (e) {
        self.postMessage({ success: false, error: e.message });
    }
});

console.log("Final worker ready.");