<?php
session_start();
header("Content-type: application/json");

include "../../config/config.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $email=$_POST['email']??null;

    $user=getUserByMail($email);
    
    $errors=[];

    if(!$user)
        $errors[]="Email doesn't exists in database";
    
    if(sizeof($errors)!=0){
        $response['error']=$errors;
        http_response_code(402);
        echo json_encode($response);
        exit;
    }else{
        $response['response']="Email found";
        http_response_code(200);
        $response["token_message"]=sendOtpToken($email);
        echo json_encode($response);
        exit;
    }

}else http_response_code(404);


