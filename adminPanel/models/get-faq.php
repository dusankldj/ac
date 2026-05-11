<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='GET'){
    $data=getAllFAQ();

    if($data){
        http_response_code(200);
        echo json_encode($data);
    }else http_response_code(502);
}else http_response_code(404);