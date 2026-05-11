<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='GET'){
    $categories=getAllCategories();

    if($categories){
        http_response_code(200);
        echo json_encode($categories);
    }else http_response_code(502);
        
}else http_response_code(404);