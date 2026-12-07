/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [1.0, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 500, 1500, "GET /chunk-3C7JVSER.js"], "isController": false}, {"data": [1.0, 500, 1500, "04 Abrir Productos"], "isController": true}, {"data": [1.0, 500, 1500, "GET /chunk-MDZTV5DT.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-ZOR65CBF.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-YESS6ST5.js"], "isController": false}, {"data": [1.0, 500, 1500, "05 Abrir Reportes"], "isController": true}, {"data": [1.0, 500, 1500, "01 Abrir login (/login)"], "isController": true}, {"data": [1.0, 500, 1500, "GET /reportes"], "isController": false}, {"data": [1.0, 500, 1500, "GET /styles-K6XTCXQ2.css"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-PIYC3SE4.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-KDJJXEN7.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-4CJYKA3W.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /main-FFABZMQM.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-QX2BYQSJ.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /login"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-SFR3WCKO.js"], "isController": false}, {"data": [1.0, 500, 1500, "02 Ingresar al Dashboard"], "isController": true}, {"data": [1.0, 500, 1500, "06 Recargar /reportes (F5)"], "isController": true}, {"data": [1.0, 500, 1500, "03 Abrir Nueva venta"], "isController": true}, {"data": [1.0, 500, 1500, "GET /favicon.ico"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-PXYAUSHT.js"], "isController": false}, {"data": [1.0, 500, 1500, "GET /chunk-4CGUKVFY.js"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 8644, 0, 0.0, 2.0783202221193906, 0, 57, 2.0, 4.0, 5.0, 6.0, 72.16925209143888, 566.5205684899269, 15.885109012598727], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET /chunk-3C7JVSER.js", 552, 0, 0.0, 1.5126811594202907, 1, 3, 1.5, 2.0, 2.0, 3.0, 4.611875579617515, 11.885487943955686, 1.0223591372784921], "isController": false}, {"data": ["04 Abrir Productos", 517, 0, 0.0, 2.0406189555125733, 1, 5, 2.0, 3.0, 3.0, 3.0, 4.547293612679649, 23.078403227632943, 1.0080426270295706], "isController": true}, {"data": ["GET /chunk-MDZTV5DT.js", 517, 0, 0.0, 2.0406189555125733, 1, 5, 2.0, 3.0, 3.0, 3.0, 4.547293612679649, 23.078403227632943, 1.0080426270295706], "isController": false}, {"data": ["GET /chunk-ZOR65CBF.js", 552, 0, 0.0, 2.2699275362318865, 1, 4, 2.0, 3.0, 3.0, 3.4700000000000273, 4.612183852343274, 48.55404485181688, 1.0224274750800029], "isController": false}, {"data": ["GET /chunk-YESS6ST5.js", 552, 0, 0.0, 3.8206521739130435, 3, 6, 4.0, 5.0, 5.0, 6.0, 4.611721458707549, 141.67982946238357, 1.0223249718033336], "isController": false}, {"data": ["05 Abrir Reportes", 512, 0, 0.0, 1.9453125000000004, 1, 3, 2.0, 3.0, 3.0, 3.0, 4.583337063262584, 15.710462003956708, 1.0160327278912173], "isController": true}, {"data": ["01 Abrir login (/login)", 552, 0, 0.0, 21.005434782608706, 16, 84, 21.0, 24.0, 25.0, 27.470000000000027, 4.601994197485578, 467.54733040567584, 9.10511742588455], "isController": true}, {"data": ["GET /reportes", 502, 0, 0.0, 1.320717131474104, 0, 4, 1.0, 2.0, 2.0, 2.0, 4.565296471444161, 5.639746129274282, 0.9719088191160422], "isController": false}, {"data": ["GET /styles-K6XTCXQ2.css", 552, 0, 0.0, 1.6213768115942016, 1, 5, 2.0, 2.0, 2.0, 4.0, 4.611644402115341, 6.7057993308102954, 1.0313150078949347], "isController": false}, {"data": ["GET /chunk-PIYC3SE4.js", 539, 0, 0.0, 1.5343228200371049, 1, 4, 2.0, 2.0, 2.0, 3.0, 4.6282382641101165, 13.50957438615736, 1.025986412063473], "isController": false}, {"data": ["GET /chunk-KDJJXEN7.js", 552, 0, 0.0, 5.192028985507244, 4, 9, 5.0, 6.0, 6.0, 7.0, 4.611798517874897, 211.89052409079898, 1.0223420542554702], "isController": false}, {"data": ["GET /chunk-4CJYKA3W.js", 539, 0, 0.0, 1.853432282003709, 1, 3, 2.0, 2.0, 3.0, 3.0, 4.628198523098059, 11.75580503767388, 1.0259776022883393], "isController": false}, {"data": ["GET /main-FFABZMQM.js", 552, 0, 0.0, 1.528985507246376, 1, 3, 2.0, 2.0, 2.0, 3.0, 4.6120682452417165, 6.611832210951991, 1.017897874438113], "isController": false}, {"data": ["GET /chunk-QX2BYQSJ.js", 552, 0, 0.0, 1.5072463768115953, 1, 4, 1.0, 2.0, 2.0, 3.0, 4.612183852343274, 12.814124081949817, 1.0224274750800029], "isController": false}, {"data": ["GET /login", 552, 0, 0.0, 1.8206521739130432, 1, 57, 2.0, 2.0, 2.0, 3.0, 4.609372390527406, 5.6941953847823905, 0.9677881484017502], "isController": false}, {"data": ["GET /chunk-SFR3WCKO.js", 539, 0, 0.0, 1.4471243042671627, 1, 4, 1.0, 2.0, 2.0, 3.0, 4.628278005804668, 13.035111102285803, 1.025995221989902], "isController": false}, {"data": ["02 Ingresar al Dashboard", 539, 0, 0.0, 4.834879406307979, 3, 9, 5.0, 6.0, 6.0, 7.600000000000023, 4.628079304156685, 38.299164085374755, 3.077853521612014], "isController": true}, {"data": ["06 Recargar /reportes (F5)", 502, 0, 0.0, 1.320717131474104, 0, 4, 1.0, 2.0, 2.0, 2.0, 4.565254954029156, 5.639694840670783, 0.9718999804476133], "isController": true}, {"data": ["03 Abrir Nueva venta", 528, 0, 0.0, 1.9886363636363626, 1, 4, 2.0, 3.0, 3.0, 3.0, 4.5705579889544845, 20.02743525042849, 1.0131998666920585], "isController": true}, {"data": ["GET /favicon.ico", 552, 0, 0.0, 1.7318840579710164, 1, 5, 2.0, 2.0, 2.0, 3.0, 4.612106780298283, 22.70922108033588, 0.9953863266073443], "isController": false}, {"data": ["GET /chunk-PXYAUSHT.js", 528, 0, 0.0, 1.9886363636363626, 1, 4, 2.0, 3.0, 3.0, 3.0, 4.5705579889544845, 20.02743525042849, 1.0131998666920585], "isController": false}, {"data": ["GET /chunk-4CGUKVFY.js", 512, 0, 0.0, 1.9453125000000004, 1, 3, 2.0, 3.0, 3.0, 3.0, 4.583378092885022, 15.710602642603932, 1.0160418233250976], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 8644, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
