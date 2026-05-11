<?php
header("Content-type: application/json");
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $nameSrb=$_POST['nameSerbian']??null;
    $nameEng=$_POST['nameEnglish']??null;
    $categoryID=$_POST['categoryID']??null;
    $noteSrb=$_POST['noteSrb']??null;
    $noteEng=$_POST['noteEng']??null;
    $price=$_POST['price']??null;
    $discountPrice=$_POST['discountPrice']??null;
    $role=$_POST['role']??null;
    $serviceID=$_POST['serviceID']??null;

    if($discountPrice=="")
        $discountPrice=null;
    if($noteSrb=="")
        $noteSrb=null;
    if($noteEng=="")
        $noteEng=null;

    $message="";
    

    $serviceObj=getServiceByID($serviceID);
    $duplicates=getServiceNameDuplicate($nameSrb, $nameEng, $serviceID);
   

    if($role=="updateButtonService"){
        $error="";
        if($nameSrb==$serviceObj->name && $nameEng==$serviceObj->name_eng && $price==$serviceObj->price && $discountPrice==$serviceObj->new_price && $categoryID==$serviceObj->category_id && $noteSrb==$serviceObj->note_srb && $noteEng==$serviceObj->note_eng){
            $message="Data didn't changed";
            http_response_code(200);
            echo json_encode($message);
            exit;
        }

        if(!empty($duplicates)){
            $error="Name exists";
            http_response_code(402);
            echo json_encode($error);
            exit;
        }else{
            $message="Successfully";
            http_response_code(200);
            updateService($nameSrb, $nameEng, $serviceID, $noteSrb, $noteEng);
            updateServicePrice($price, $discountPrice, $categoryID, $serviceID);
            echo json_encode($message);
            exit;
        }
    }else if($role=="insertButtonService"){
        if(!empty($duplicates)){
            $error="Name exists";
            http_response_code(402);
            echo json_encode($error);
            exit;
        }else{
            $message="Successfully";
            http_response_code(200);

            insertNewService($nameSrb, $nameEng, $noteSrb, $noteEng);

            $lastServiceID=getMaxServiceID();
            
            if($lastServiceID==null){
                http_response(502);
                exit;
            }

            insertServicePrice($price, $discountPrice, $categoryID, $lastServiceID);
            
            updateLastmodInSitemap($sitemapPath, $pricesURL);
            echo json_encode($message);
            exit;
        }
    }

}else http_response_code(404);