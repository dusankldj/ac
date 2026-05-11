<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['id']??null;
    $lang=$_POST['lang']??null;

    $companyContact=getCompanyData();
    $items=getItemsForPDF($id, $lang);
    $invoiceData=getInvoiceDataForPDF($id);
    $customerData=getCustomerDataForPDF($id);

    http_response_code(200);
    echo json_encode([
        "companyData"=>$companyContact,
        "items"=>$items,
        "invoice_data"=>$invoiceData,
        "customer_data"=>$customerData
    ]);
}else http_response_code(404);