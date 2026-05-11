<?php
header("Content-type: application/json");
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $name=$_POST['name']??null;
    $tin=$_POST['tin']??null;
    $regNumber=$_POST['regNum']??null;
    $email=$_POST['email']??null;
    $telephone=$_POST['phone']??null;
    $established=$_POST['established']??null;
    $image=$_FILES['image']??null;

    $companyData=getCompanyData();
    
    if($name==$companyData->company_name && $tin==$companyData->tin && $regNumber==$companyData->reg_number && $email==$companyData->email && $telephone==$companyData->telephone && $image==null){
        http_response_code(200);
        echo json_encode("Didn't changed");
    }else{
        if($image!=null){
            $targetFile = "../../assets/images/company_logo/" . basename($image['name']);
            $pathForDB="/vezbanje/project/assets/images/company_logo/".basename($image['name']);

            $dotPosition = strrpos($image["name"], '.');
            $alt = substr($image["name"], 0, $dotPosition);

            unlink("../../assets/images/company_logo/".$companyData->image_name);
            updateCompanyData1($name, $regNumber, $tin, $established, $pathForDB, $alt , $email, $telephone, $image["name"]);
            move_uploaded_file($image['tmp_name'], $targetFile);
            
        }else{
            updateCompanyData2($name, $regNumber, $tin, $established, $email, $telephone);
        }
        updateAllLastmodInSitemap($sitemapPath);
        http_response_code(200);
        echo json_encode("Successfully");
    }
}else http_response_code(404);