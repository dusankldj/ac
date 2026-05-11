<?php
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD'] == 'POST'){
    $id = $_POST['faqID']??null;

    if($id){
        deleteFaqByID($id);
        http_response_code(200);

        updateLastmodInSitemap($sitemapPath, $faqURL);
        updateLastmodInSitemap($sitemapPath, $homeURL);

        echo json_encode(["success" => true]);
    }else http_response_code(204);
}else http_response_code(404);