<?php
header("Content-type: application/json");

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

include "../config/connection.php";
include "functions.php";

require "../vendor/autoload.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $name=$_POST['name']??null;
    $surname=$_POST['surname']??null;
    $phone=$_POST['phone']??null;
    $email=$_POST['email']??null;
    $question=$_POST['question']??null;

    $companyEmail=getCompanyMail();
    $companyEmail=$companyEmail->email;

    

    $mail = new PHPMailer(true);

     try {
        // SMTP PODEŠAVANJA
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = $companyEmail;             // login nalog firme
        $mail->Password   = 'dvlj jvnl snrc lxyy';   
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;

        // FROM → mora biti firma (SMTP nalog), ne ti, ne korisnik
        $mail->setFrom($companyEmail, "Website Contact Form");

        // Gde mail stiže → na email firme
        $mail->addAddress($companyEmail);

        // Reply ide korisniku (da možeš da mu odgovoriš direktno)
        $mail->addReplyTo($email, "$name $surname");

        // Sadržaj mejla
        $mail->isHTML(true);
        $mail->Subject = 'Pitanje sa sajta';
        $mail->Body = "
            <strong>Name:</strong> $name<br>
            <strong>Surname:</strong>$surname<br>
            <strong>Email:</strong> $email<br>
            <strong>Phone:</strong> $phone<br>
            <strong>Question:</strong><br>$question
        ";

        $mail->send();
        echo json_encode(["message" => "OK"]);

    } catch (Exception $e) {
        echo json_encode(["error" => $mail->ErrorInfo]);
    }
}else http_response_code(404);