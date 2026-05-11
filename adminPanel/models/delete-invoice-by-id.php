<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $invoiceID=$_POST['id']??null;

    $customerID=getCustomerByID($invoiceID);
    $customerID=$customerID->id;

    deleteInvoiceItems($invoiceID);
    deleteInvoice($invoiceID);
    deleteCustomerAndAddress($customerID);

    http_response_code(200);
    echo json_encode("Successfully");
}else http_response_code(404);