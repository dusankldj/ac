<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "../../config/config.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['catID']??null;
    $nameSrb=$_POST['nameSrb']??null;
    $nameEng=$_POST['nameEng']??null;
    $role=$_POST['role']??null;

    $message=null;
    $error=null;

    $categoriesByName=getCategoriesByName($nameSrb, $nameEng, $id);
    if($role=="updateButton"){
        $categoryObj=getCategoryRowByID($id);

        if($nameSrb==$categoryObj->name && $nameEng==$categoryObj->name_eng)
            $message="Data didn't changed";
        elseif(!empty($categoriesByName))
            $error="Name exists";

        if($message!=null){
            http_response_code(200);
            echo json_encode($message);
        }elseif($error!=null){
            http_response_code(400);
            echo json_encode($error);
        }else{
            updateLastmodInSitemap($sitemapPath, $homeURL);
            updateLastmodInSitemap($sitemapPath, $pricesURL);

            updateCategory($nameSrb, $nameEng, $id);
            http_response_code(200);
            echo json_encode("Successfully");
        }
    }else if($role=="insertButton"){
        if(!empty($categoriesByName))
            $error="Name exists";

        if($error!=null){
            http_response_code(400);
            echo json_encode($error);
        }else{
            updateLastmodInSitemap($sitemapPath, $homeURL);
            updateLastmodInSitemap($sitemapPath, $pricesURL);

            insertCategory($nameSrb, $nameEng);
            http_response_code(200);
            echo json_encode("Successfully");
        }
    }

   

}else http_response_code(404);