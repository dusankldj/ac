<?php
header("Content-type: application/json");
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $serviceID=$_POST['id']??null;

    if($serviceID){
        //deleteServicePrice($serviceID);
        deleteService($serviceID);
        http_response_code(200);

        updateLastmodInSitemap($sitemapPath, $pricesURL);
        updateLastmodInSitemap($sitemapPath, $homeURL);

        echo json_encode(["success" => true]);
    }else http_response_code(204);
}else http_response_code(404);