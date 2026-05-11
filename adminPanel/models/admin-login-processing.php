<?php
session_start();
require_once "../../config/connection.php";
require_once "functions.php";
if($_SERVER['REQUEST_METHOD']=='POST'){

    try{
        $username=$_POST['txtUsrname']??null;
        $password=$_POST['txtPass']??null;

        $errors=[];

        $user=getUserByUsrName($username);
        

        if($username==null)
            $errors[]="Enter username";
        else{
            if(strlen($username)<3)
                $errors[]="Username too short";
            else
                if($user->username!=$username)
                    $errors[]="This user doesn't exists";
        }
        if($password==null)
            $errors[]="Enter password";
        else{
            if(strlen($password)<8)
                $errors[]="Password too short";
            else
                if($user->password!=$password)
                    $errors[]="Incorrect password";
        }

        if(sizeof($errors)==0){
            $_SESSION['name']=$user->name;
            $_SESSION['username']=$user->username;
            $_SESSION['email']=$user->email;
            $_SESSION['role_id']=$user->role_id;
            http_response_code(200);
            header("Location: ../home.php?page=home");
            exit;
        }else{
            $_SESSION['errors']=$errors;
            header("Location: ../adminLogin.php");
            http_response_code(302);
            exit;
        }
    }catch(PDOException $ex){
        http_response_code(500);
    }
    

}else http_response_code(404);
?>