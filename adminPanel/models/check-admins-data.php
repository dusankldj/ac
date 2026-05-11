<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

session_start();

if($_SERVER['REQUEST_METHOD']=='POST'){
    $sessionEmail=$_SESSION['email']?? $_SESSION['email_temp'];
    $inputedEmail=$_POST['inputedEmail']??null;
    $username=$_POST['username']??null;

    $name=$_POST['name']??null;
    $surname=$_POST['surname']??null;
    $phone=$_POST['phone']??null;

    $errors=[];

    $userToCheck=getUserByMail($sessionEmail);


    if($inputedEmail==$userToCheck->email && $username==$userToCheck->username && $name==$userToCheck->name && $surname==$userToCheck->surname && $phone==$userToCheck->telephone)
        $message="Same data";
    else{
        $usersMailsAndUsrNames=getUsersByMailAndUserName($username, $inputedEmail);
        

        foreach($usersMailsAndUsrNames as $u){
            if($userToCheck->user_id!=$u->user_id){
                if($u->username==$username)
                    $errors[]="Username exists";
                if($u->email==$inputedEmail)
                    $errors[]="Email exists";
            }
        }
    }


    if(sizeof($errors)==0){

        http_response_code(200);
        if(isset($message))
            echo json_encode($message);
        else{
            updateAdminsData($name, $surname, $username, $inputedEmail, $phone, $sessionEmail);
            $_SESSION['name']=$name;
            $_SESSION['username']=$username;
            if(isset($_SESSION['email']))
                $_SESSION['email']=$inputedEmail;
            else if(isset($_SESSION['email_temp']))
                $_SESSION['email_temp']=$inputedEmail;
            echo json_encode("Successfully");
        }
    }else{
        http_response_code(401);
        echo json_encode($errors);
        
    }
    
    
    
}else http_response_code(404);