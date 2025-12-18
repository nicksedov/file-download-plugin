(function (window, undefined) {

    window.Asc.plugin.init = function () {
        console.log("Plugin initialized");
    };

    window.Asc.plugin.button = function (id) { };

    async function getCurrentDocument() {
        return new Promise((resolve, reject) => {
            window.Asc.plugin.callCommand(function () {

                function describeObject(obj, indent = 0, depth = 0) {
                    if (!obj || typeof obj !== 'object') {
                        return 'Invalid input: expected an object';
                    }

                    const descriptions = [];
                    const indentStr = '  '.repeat(indent);

                    for (const key in obj) {
                        if (obj.hasOwnProperty(key) && key !== 'workbook') {
                            const value = obj[key];
                            const type = typeof value;

                            if (type === 'function') {
                                descriptions.push(`${indentStr}"${key}": "<function>"`);
                            } else if (type === 'string') {
                                descriptions.push(`${indentStr}"${key}": "${value}"`);
                            } else if (type === 'number' || type === 'boolean') {
                                descriptions.push(`${indentStr}"${key}": ${value}`);
                            } else if (value === null) {
                                descriptions.push(`${indentStr}"${key}": null`);
                            } else if (type === 'object') {
                                // рекурсия с ограничением глубины
                                if (depth >= 4) {
                                    descriptions.push(`${indentStr}"${key}": "<max depth reached>"`);
                                } else {
                                    try {
                                        const nested = describeObject(value, indent + 1, depth + 1);
                                        descriptions.push(
                                            `${indentStr}"${key}": {\n${nested}\n${indentStr}}`
                                        );
                                    } catch (e) {
                                        // на случай, если объект не сериализуем или цикличен
                                        descriptions.push(`${indentStr}"${key}": "<non-parseable object>"`);
                                    }
                                }
                            } else {
                                descriptions.push(`${indentStr}"${key}": "<type ${type}>"`);
                            }
                        }
                    }

                    return descriptions.join(',\n');
                }

                try {
                    // В Р7-Офис используется объект Api для работы с документом
                    return describeObject(Api);
                } catch (error) {
                    console.error('Error getting current document:', error);
                    return "Something went wrong";
                }
            }, false, false, function (result) {
                resolve(result);
            });
        });
    }

    // Привязка к кнопке
    document.getElementById('btn-download').addEventListener('click', async function () {
        let result = await getCurrentDocument();
        console.log(`Результат:\n{\n${result}\n}\n`);
    });

})(window, undefined);
