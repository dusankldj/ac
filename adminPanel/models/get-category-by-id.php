<?php
include "../../config/connection.php";
include "functions.php";
header("Content-type: application/json");

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['catID']??null;

    $categoryObj=getCategoryById($id);

    if($categoryObj){
        echo json_encode($categoryObj);
        http_response_code(200);
    }else http_response_code(502);
}else http_response_code(404);