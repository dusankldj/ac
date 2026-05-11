<?php
include "../../config/connection.php";
include "functions.php";
header("Content-type: application/json");

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['faqID']??null;

    $faqObj=getFaqByID($id);

    if($faqObj){
        http_response_code(200);
        echo json_encode($faqObj);
    }else http_response_code(502);
}else http_response_code(404);