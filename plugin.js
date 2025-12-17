(function(window, undefined){
    
    window.Asc.plugin.init = function() {
        console.log("Plugin initialized");
    };
    
    window.Asc.plugin.button = function(id) {};
    
    function downloadFile(format) {
        window.Asc.plugin.executeMethod("GetFileToDownload", [format], function(result) {
            if (result && result.url) {
                console.log("Download URL:", result.url);
                window.open(result.url, '_blank');
            } else if (result && result.error) {
                console.error("Error:", result.error);
            }
        });
    }
    
    // Привязка к кнопке
    document.getElementById('btn-pdf').addEventListener('click', function() {
        downloadFile('pdf');
    });
    
})(window, undefined);
