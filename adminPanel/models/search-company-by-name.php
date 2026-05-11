<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $string=$_POST['word']??null;

    if($string!=null){
        $customers=getCustomersByCompanyName($string);

        http_response_code(200);
        echo json_encode($customers);
    }else http_response_code(502);
}else http_response_code(404);