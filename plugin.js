(function (window, undefined) {

    window.Asc.plugin.init = function (initData) {
        if (initData) {
            console.log("Init data:", initData);
        }    
        console.log("Plugin initialized");
    };

    window.Asc.plugin.button = function (id) { };

    async function downloadFile(format) {

        return new Promise((resolve, reject) => {
            let callbackInvoked = false;
            // Устанавливаем таймаут 10 сек, иначе исполнение зависает
            const timeoutId = setTimeout(() => {
                if (!callbackInvoked) {
                    console.error('[FileDownloader] таймаут ожидания вызова callback-функции');
                    reject(new Error('ERROR_CALLBACK_FAILED'));
                } else {
                    console.error('[FileDownloader] таймаут во время выполнения callback-функции');
                    reject(new Error('ERROR_TIMEOUT'));
                }
            }, 10000);

            try {
                window.Asc.plugin.executeMethod("GetFileToDownload", [format], function (resultUrl) {
                    callbackInvoked = true;
                    if (resultUrl) {
                        console.log("Download URL:", resultUrl);
                        window.open(resultUrl, '_blank');
                    } else {
                        console.error("Error: не сформирован URL");
                    }
                    clearTimeout(timeoutId);
                    resolve(result);
                });
            } catch (error) {
                console.error('[FileDownloader] SDK internal error during get current document:', error);
                reject(new Error('ERROR_GET_CURRENT_DOCUMENT_SDK_INTERNAL'));
            }
        });
    }

    // Привязка к кнопке
    document.getElementById('btn-xlsx').addEventListener('click', async function () {
        let url = await downloadFile('xlsx');
        console.log('URL для скачивания:', url)
    });

    document.getElementById('btn-pdf').addEventListener('click', async function () {
        let url = await downloadFile('pdf');
        console.log('URL для скачивания:', url)
    });

})(window, undefined);
