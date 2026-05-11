<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='GET'){
    $invoices=getAllInvoices();

    http_response_code(200);
    echo json_encode($invoices);
        
}else http_response_code(404);