<?php
include "../../config/connection.php";
include "functions.php";

header("Content-type: application/json");

if($_SERVER['REQUEST_METHOD']=='GET'){
    $serviceCategories=getServiceCategories();

    if($serviceCategories){
        http_response_code(200);
        echo json_encode($serviceCategories);
    }else{//!!!
        http_response_code(200);
        echo json_encode(null);
    }
}else http_response_code(404);