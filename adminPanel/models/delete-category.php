<?php
include "../../config/connection.php";
include "../../config/config.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD'] == 'POST'){
    $id = $_POST['id'] ?? null;

    if($id){

        // 1. Uzmi service id-eve
        $serviceIds = getServiceIdsByCategory($id);

        //deleteServicePricesByCatID($id);
        deleteServicesByIds($serviceIds);
        deleteCategoryByID($id);

        updateLastmodInSitemap($sitemapPath, $homeURL);
        updateLastmodInSitemap($sitemapPath, $pricesURL);

        http_response_code(200);
        echo json_encode(["success" => true]);
    }else http_response_code(204);
}else http_response_code(404);
