(function (window, undefined) {

    window.Asc.plugin.init = function () {
        console.log("Plugin initialized");
    };

    window.Asc.plugin.button = function (id) { };

    async function getCurrentDocument() {
        return new Promise((resolve, reject) => {
            window.Asc.plugin.callCommand(function () {

                function describeObject(obj, indent = 0) {
                    if (!obj || typeof obj !== 'object') {
                        return 'Invalid input: expected an object';
                    }
                    const descriptions = [];
                    const indentStr = '  '.repeat(indent);
                    for (const key in obj) {
                        if (obj.hasOwnProperty(key)) {
                            const value = obj[key]; 
                            const type = typeof value;
                            if (type === 'function') {
                                descriptions.push(`${indentStr}"${key}": "<function>"`);
                            } else if (type === 'string') {
                                descriptions.push(`${indentStr}"${key}": "${value}"`);
                            } else if (type === 'number') {
                                descriptions.push(`${indentStr}"${key}": ${value}`);
                            } else if (value === null) {
                                descriptions.push(`${indentStr}"${key}": null`);
                            } else {
                                try {
                                    let v = JSON.stringify(value);
                                    descriptions.push(`${indentStr}"${key}": ${v}`);
                                } catch (e) {
                                    descriptions.push(`${indentStr}"${key}": "<unparsed>"`);
                                }
                            }
                        }
                    }
                    return descriptions.join(',\n');


                    //const descriptions = [];
                    //const indentStr = '  '.repeat(indent);

                    // for (const key in obj) {
                    //     if (obj.hasOwnProperty(key)) {
                    //         const value = obj[key];
                    //         const type = typeof value;

                    //         if (type === 'function') {
                    //             descriptions.push(`${indentStr}${key}: function`);
                    //         } else if (Array.isArray(value)) {
                    //             // Обработка массивов
                    //             if (value.length === 0) {
                    //                 descriptions.push(`${indentStr}${key}: []`);
                    //             } else {
                    //                 const items = value.map(item => {
                    //                     if (typeof item === 'string') {
                    //                         return `'${item}'`;
                    //                     } else if (typeof item === 'number') {
                    //                         return `${item}`;
                    //                     } else if (typeof item === 'function') {
                    //                         return 'function';
                    //                     } else {
                    //                         return String(item);
                    //                     }
                    //                 }).join(', ');
                    //                 descriptions.push(`${indentStr}${key}: [${items}]`);
                    //             }
                    //         } else if (value instanceof Map) {
                    //                 const items = value.forEach((value, key) => {
                    //                     if (typeof value === 'string') {
                    //                         return `${key}: '${item}'`;
                    //                     } else if (typeof value === 'number') {
                    //                         return `${key}: ${item}`;
                    //                     } else if (Array.isArray(value)) {
                    //                         return `${key}: [array]`;
                    //                     } else {
                    //                         return String(item);
                    //                     }
                    //                 }).join(', ');
                    //                 descriptions.push(`${indentStr}${key}: {${items}}`);
                    //         } else if (type === 'string') {
                    //             descriptions.push(`${indentStr}${key}: '${value}'`);
                    //         } else if (value === null) {
                    //             descriptions.push(`${indentStr}${key}: null`);
                    //         } else if (type === 'object') {
                    //             let expandItems = [
                    //                 'aWorksheets', 'aWorksheetsById', 'theme', 'clrSchemeMap', 'CellStyles', 'TableStyles', 
                    //                 'SlicerStyles', 'oStyleManager', 'sharedStrings', 'workbookFormulas',
                    //                 'CellStyles', 'DefaultStyles', 'CustomStyles', 'text', 'multiTextMap', 'all'
                    //             ];
                    //             if (expandItems.includes(key)) {
                    //                 // Вложенный объект первого уровня
                    //                 try {
                    //                     descriptions.push(`${indentStr}${key}: {`);
                    //                     descriptions.push(describeObject(value, indent + 1));
                    //                     descriptions.push(`${indentStr}}`);
                    //                 } catch (error) {
                    //                     console.error('Error describing object:', error);
                    //                     descriptions.push(`${indentStr}${key}: [object*]`);
                    //                 }
                    //             } else {
                    //                 descriptions.push(`${indentStr}${key}: [object]`);
                    //             }
                    //         } else {
                    //             descriptions.push(`${indentStr}${key}: ${value}`);
                    //         }
                    //     }
                    // }

                    //return descriptions.join('\n');
                }
                // ======
                try {
                    // В Р7-Офис используется объект Api для работы с документом
                    return describeObject(Api.wbModel)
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
