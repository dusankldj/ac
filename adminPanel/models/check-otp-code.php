<?php
session_start();
header("Content-type: application/json");

include "../../config/config.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $codeToCheck=$_POST['code']??null;
    $email=$_POST['email']??null;

    $error=null;
    
    if($codeToCheck==null || $codeToCheck=="")
        $error="Insert code";
    else if(strlen($codeToCheck)<6)
        $error="Insert all characters of code";
    else{
        if($email==null)
            $error="Email error";
        
        $error=checkTokenValidation($email, $codeToCheck);
    }
    

    if($error==null || $error==""){
        $_SESSION['email_temp']=$email;
        $_SESSION['name']="temp";
        $_SESSION['role_id']="1";

        $response["message"]="Successfully";
        http_response_code(200);
        echo json_encode($response);
        exit;
    }else{
        $response["token_error"]=$error;
        http_response_code(402);
        echo json_encode($response);
        exit;
    }

}else http_response_code(404);

