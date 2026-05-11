<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $invoiceID=$_POST['id']??null;
    $lang=$_POST['lang']??null;

    $invoiceInfo=getInvoiceInfoForModal($invoiceID);
    $invoiceItems=getItemsForPDF($invoiceID, $lang);
    
    if($invoiceInfo && $invoiceItems){
        http_response_code(200);
        echo json_encode([
            "info" => $invoiceInfo,
            "invoice_items" => $invoiceItems,
        ]);
    }else http_response_code(400);
}else http_response_code(404);