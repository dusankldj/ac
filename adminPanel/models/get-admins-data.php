<?php
session_start();
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='GET'){
    $email=$_SESSION['email_temp']?? $_SESSION['email'];

    $user=getUserByMail($email);
    http_response_code(200);
    echo json_encode($user);
}else http_response_code(404);