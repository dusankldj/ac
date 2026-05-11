<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['invID']??null;
    $lang=$_POST['lang']??null;

    if($id!=null){
        $invoice=getInvoiceByID($id);
        $invoice_items=getInvoiceItemsByID($id, $lang);

        if($invoice && $invoice_items){
            http_response_code(200);
            echo json_encode([
                "invoice" => $invoice,
                "items" => $invoice_items
            ]);
        }
    }else{
        $invNum=getMaxInvoiceNum();
        
        http_response_code(200);
        echo json_encode($invNum);
    }
}else http_response_code(404);