(function (window, undefined) {

    window.Asc.plugin.init = function () {
        console.log("Plugin initialized");
    };

    async function getWorksheetData() {
        return new Promise((resolve, reject) => {
            window.Asc.plugin.callCommand(function () {

                /**
                 * Удаляет циклические зависимости из объекта
                 * @param {*} obj - Объект для очистки
                 * @param {Set} visited - Набор уже посещённых объектов
                 * @param {string[]} fieldsToSkip - Поля, которые нужно пропустить
                 */
                function cleanCircularReferences(obj, visited = new Set(), fieldsToSkip = [
                    'FontLoader', 'Api', 'Worksheet', 'Range']) {
                    if (obj === null || typeof obj !== 'object') {
                        return obj;
                    }

                    // Если объект уже посещали, пропускаем его
                    if (visited.has(obj)) {
                        return undefined;
                    }

                    visited.add(obj);

                    // Обработка массивов
                    if (Array.isArray(obj)) {
                        return obj
                            .map(item => cleanCircularReferences(item, visited, fieldsToSkip))
                            .filter(item => item !== undefined);
                    }

                    // Обработка объектов
                    const cleaned = {};
                    for (const key in obj) {
                        if (!obj.hasOwnProperty(key)) continue;

                        // Пропускаем опасные поля
                        if (fieldsToSkip.includes(key)) {
                            console.log(`Skipped circular field: ${key}`);
                            continue;
                        }

                        try {
                            const value = obj[key];

                            // Пропускаем функции, символы и undefined
                            if (typeof value === 'function' || typeof value === 'symbol' || value === undefined) {
                                continue;
                            }

                            // Рекурсивно очищаем объекты и массивы
                            if (typeof value === 'object' && value !== null) {
                                const cleanedValue = cleanCircularReferences(value, visited, fieldsToSkip);
                                if (cleanedValue !== undefined) {
                                    cleaned[key] = cleanedValue;
                                }
                            } else {
                                cleaned[key] = value;
                            }
                        } catch (e) {
                            console.warn(`Error processing field ${key}:`, e.message);
                            continue;
                        }
                    }

                    visited.delete(obj); // Удаляем из visited для других веток дерева
                    return cleaned;
                }
                try {
                    // [https://support.r7-office.ru/category/using-api-document-builder/api-tables/api-api-tablic/](https://support.r7-office.ru/category/using-api-document-builder/api-tables/api-api-tablic/)
                    let oWorksheet = Api.GetActiveSheet();
                    let oRange = oWorksheet.GetUsedRange();
                    let addr = oRange.GetAddress(true, true, "xlA1", false);
                    let result = {};
                    result.range = addr;
                    result.areas = [];
                    var oAreas = oRange.GetAreas();
                    var areasCount = oAreas.GetCount();
                    for (let i = 0; i < areasCount; i++) {
                        let oArea = oAreas.GetItem(i);
                        result.areas.push(oArea);
                    }
                    
                    // Предобработка объекта для удаления циклических ссылок
                    //const cleanedRange = cleanCircularReferences(oRange);
                    // const result = {
                    //     data: cleanedRange
                    // };

                    return JSON.stringify(result); // Serialize to JSON string
                } catch (error) {
                    console.error('Error in getWorksheetData:', error);
                    return JSON.stringify({ error: error.message });
                }
            }, false, false, function (resultString) {
                try {
                    // Deserialize the JSON string back to object
                    const result = resultString ? JSON.parse(resultString) : null;
                    if (result && result.error) {
                        reject(new Error(result.error));
                    } else if (!result) {
                        resolve({ data: [] });
                    } else {
                        resolve(result);
                    }
                } catch (parseError) {
                    reject(new Error('Failed to parse result: ' + parseError.message));
                }
            }.bind(this));
        });
    }

    // Привязка к кнопке
    document.getElementById('btn-pdf').addEventListener('click', async function () {
        try {
            let data = await getWorksheetData();
            console.log('Worksheet data:', data);
        } catch (error) {
            console.error('Error fetching worksheet data:', error);
        }
    });

})(window, undefined);
