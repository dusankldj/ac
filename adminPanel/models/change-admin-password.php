<?php
header('Content-Type: application/json');
session_start();
require_once "../../config/connection.php";
require_once "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $oldPass=$_POST['oldPassword']??null;
    $newPass=$_POST['newPassword']??null;
    
    $email=$_SESSION['email_temp']?? $_SESSION['email'];
    $user=getUserByMail($email);

    if(isset($_SESSION['email_temp']))
        $tokenObj=getTokenRowByMail($email);

    /*sljaka i kada radim s tokenom kao temp admin i kao klasican admin
      ne znam zasta ce mi mail u sesiji, proveriti!*/

    if(isset($_SESSION['email_temp']) && !tokenIsValid($email, $tokenObj)){
        session_unset();
        session_destroy();
        $response['redirect']="Yes";
        deleteTokenByID($tokenObj->id);
    }

    if($user->password!=$oldPass && $oldPass!=$tokenObj->token){
        $response['message']="Error password/token";
        http_response_code(401);
        echo json_encode($response);
        exit;
    }else{
        if(isset($_SESSION['email_temp'])){
            unset($_SESSION['email_temp']);
            $_SESSION['name']=$user->name;
            $_SESSION['email']=$user->email;
            deleteTokenByID($tokenObj->id);
        }
        updateAdminPass($user->username, $newPass);
        $response['message']="Successfully";
        http_response_code(200);
        echo json_encode($response);
        exit;
    }
        
}else http_response_code(404);