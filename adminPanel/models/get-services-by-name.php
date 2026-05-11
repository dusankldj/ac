<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $word=$_POST['word']??null;
    $lang=$_POST['lang']??null;
    
    if($word!=null){
        $items=getPriceListItemByName($word, $lang);

        http_response_code(200);
        echo json_encode($items);
    }else http_response_code(502);
}else http_response_code(404);