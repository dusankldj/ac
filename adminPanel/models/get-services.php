<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER["REQUEST_METHOD"]=='GET'){
    $allServices=getServices();

    if($allServices){
        http_response_code(200);
        echo json_encode($allServices);
    }else{
        http_response_code(200);
        echo json_encode(null);
    }
}else http_response_code(404);