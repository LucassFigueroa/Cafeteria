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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 42244, 0, 0.0, 2.842178770949714, 0, 155, 2.0, 5.0, 6.0, 8.0, 703.9141519337477, 5584.832856526919, 154.95574917101294], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET /chunk-3C7JVSER.js", 2744, 0, 0.0, 2.2773323615160392, 1, 21, 2.0, 4.0, 5.0, 7.0, 45.97007924142668, 118.47171788879395, 10.190632800589704], "isController": false}, {"data": ["04 Abrir Productos", 2454, 0, 0.0, 2.5126324368378095, 1, 19, 2.0, 4.0, 5.0, 7.0, 44.07565062772779, 223.69253546123176, 9.770676457513876], "isController": true}, {"data": ["GET /chunk-MDZTV5DT.js", 2454, 0, 0.0, 2.5122249388753026, 1, 19, 2.0, 4.0, 5.0, 7.0, 44.07565062772779, 223.69253546123176, 9.770676457513876], "isController": false}, {"data": ["GET /chunk-ZOR65CBF.js", 2744, 0, 0.0, 3.03862973760933, 1, 22, 3.0, 4.0, 5.0, 8.0, 46.05263157894736, 484.81188322368416, 10.208932976973683], "isController": false}, {"data": ["GET /chunk-YESS6ST5.js", 2744, 0, 0.0, 4.987973760932941, 3, 36, 4.0, 7.0, 8.0, 11.550000000000182, 45.950833947350795, 1411.6868019040123, 10.186366509813116], "isController": false}, {"data": ["05 Abrir Reportes", 2344, 0, 0.0, 2.354522184300339, 1, 14, 2.0, 4.0, 4.75, 6.0, 43.69384483465682, 149.77089391566938, 9.686037868620215], "isController": true}, {"data": ["01 Abrir login (/login)", 2744, 0, 0.0, 29.102769679300287, 17, 345, 26.0, 38.0, 44.0, 63.0, 45.60563754819838, 4633.381349928533, 90.23146647719719], "isController": true}, {"data": ["GET /reportes", 2244, 0, 0.0, 1.8792335115864507, 0, 9, 2.0, 3.0, 4.0, 6.0, 43.066884176182704, 53.20274265905384, 9.168535889070148], "isController": false}, {"data": ["GET /styles-K6XTCXQ2.css", 2744, 0, 0.0, 2.32215743440234, 1, 28, 2.0, 4.0, 5.0, 7.0, 45.93698731040948, 66.7970450246091, 10.273017670003682], "isController": false}, {"data": ["GET /chunk-PIYC3SE4.js", 2652, 0, 0.0, 2.2375565610859716, 1, 10, 2.0, 4.0, 5.0, 6.0, 45.29384639032638, 132.21026060613823, 10.040725713480555], "isController": false}, {"data": ["GET /chunk-KDJJXEN7.js", 2744, 0, 0.0, 6.493804664723034, 4, 42, 6.0, 9.0, 10.0, 13.550000000000182, 45.98240469208211, 2112.675953079179, 10.193365102639296], "isController": false}, {"data": ["GET /chunk-4CJYKA3W.js", 2652, 0, 0.0, 2.3208898944193073, 1, 16, 2.0, 4.0, 5.0, 6.4699999999998, 45.29152577108311, 115.04224465877651, 10.0402112793319], "isController": false}, {"data": ["GET /main-FFABZMQM.js", 2744, 0, 0.0, 2.252186588921285, 1, 24, 2.0, 4.0, 4.0, 7.0, 46.008618232424006, 65.9576675441391, 10.154245820827954], "isController": false}, {"data": ["GET /chunk-QX2BYQSJ.js", 2744, 0, 0.0, 2.2725947521865866, 1, 24, 2.0, 4.0, 4.0, 7.0, 46.03640634174985, 127.90388285378744, 10.205336171462125], "isController": false}, {"data": ["GET /login", 2744, 0, 0.0, 2.95116618075802, 1, 155, 2.0, 4.0, 5.0, 8.0, 45.811977227574005, 56.593897649297965, 9.61872568743009], "isController": false}, {"data": ["GET /chunk-SFR3WCKO.js", 2652, 0, 0.0, 2.2383107088989385, 1, 15, 2.0, 4.0, 5.0, 7.0, 45.29384639032638, 127.56587206025516, 10.040725713480555], "isController": false}, {"data": ["02 Ingresar al Dashboard", 2652, 0, 0.0, 6.796757164404214, 3, 33, 6.0, 11.0, 13.0, 18.0, 45.28765860072747, 374.77306541266074, 30.118062018647862], "isController": true}, {"data": ["06 Recargar /reportes (F5)", 2244, 0, 0.0, 1.8792335115864507, 0, 9, 2.0, 3.0, 4.0, 6.0, 43.066884176182704, 53.20274265905384, 9.168535889070148], "isController": true}, {"data": ["03 Abrir Nueva venta", 2550, 0, 0.0, 2.4635294117647097, 1, 10, 2.0, 4.0, 5.0, 7.0, 44.73684210526316, 196.02950246710526, 9.917249177631579], "isController": true}, {"data": ["GET /favicon.ico", 2744, 0, 0.0, 2.5065597667638504, 1, 25, 2.0, 4.0, 5.0, 8.0, 46.02173621360526, 226.60311912988058, 9.932425491412854], "isController": false}, {"data": ["GET /chunk-PXYAUSHT.js", 2550, 0, 0.0, 2.4635294117647097, 1, 10, 2.0, 4.0, 5.0, 7.0, 44.73684210526316, 196.02950246710526, 9.917249177631579], "isController": false}, {"data": ["GET /chunk-4CGUKVFY.js", 2344, 0, 0.0, 2.354522184300339, 1, 14, 2.0, 4.0, 4.75, 6.0, 43.69384483465682, 149.77089391566938, 9.686037868620215], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 42244, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
