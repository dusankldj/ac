<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['serviceID']??null;

    $service=getServiceByID($id);

    if($service){
        http_response_code(200);
        echo json_encode($service);
    }else http_response_code(204);
}else http_response_code(404);