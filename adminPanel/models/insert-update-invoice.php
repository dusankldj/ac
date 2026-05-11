<?php
header("Content-type: application/json");
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['id']??null;
    $role=$_POST['role']??null;
    $lang=$_POST['lang']??null;
    $type=$_POST['type']??null;

    $invoiceNum=$_POST['invNum']??null;

    $name=$_POST['name']??null;
    $surname=$_POST['surname']??null;

    $companyName=$_POST['companyName']??null;
    $companyTin=$_POST['companyTin']??null;
    $companyRegNum=$_POST['companyRegNum']??null;

    $clientID=$_POST['clientID']??null;
    $street=$_POST['street']??null;
    $houseNum=$_POST['houseNum']??null;
    $neighborhood=$_POST['neighborhood']??null;
    $municipality=$_POST['municipality']??null;
    $status=$_POST['status']??null;
    $note=$_POST['note']??null;
    $deduction=$_POST['deduction']??null;
    $materialPrice=$_POST['materialPrice']??null;
    $invoiceItems=$_POST['invoiceItems']??null;

    if($name=="")$name=null;
    if($surname=="")$surname=null;
    if($companyName=="")$companyName=null;
    if($companyRegNum=="")$companyRegNum=null;
    if($companyTin=="")$companyTin=null;

    $statusMap = [
        1 => "pending",
        2 => "paid",
        3 => "cancelled"
    ];

    $normalizedStatus = $statusMap[$status] ?? null;

    $invoice_items=getInvoiceItemsByID($id, $lang);
    
    if($role=="insert"){
        if(!checkInvoiceItems($invoiceItems, $lang)){
            http_response_code(400);
            echo json_encode("Service doesn't exist");
            exit;
        }

        insertInvoiceData($id, $invoiceNum, $type, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction);
        $newInvoiceID=getLastID("invoice");

        insertInvoiceItems($invoiceItems, $newInvoiceID);

        $lastID=getLastID("invoice");
        updateInvoiceData($lastID, $invoiceNum, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction);

        http_response_code(200);
        echo json_encode("Successfully");
        }else if($role=="update"){
            $invoice=getInvoiceByID($id);
            $invoice=$invoice[0];

            if(checkChangesInvoice($invoice, $name, $surname, $companyName, $companyRegNum, $companyTin, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction) || checkChangesInvoiceItems($invoice_items, $invoiceItems)){
                if(!checkInvoiceItems($invoiceItems, $lang)){
                    http_response_code(400);
                    echo json_encode("Service doesn't exist");
                    exit;
                }

                

                if(checkChangesInvoiceItems($invoice_items, $invoiceItems)){
                    updateInvoiceItems($invoiceItems, $id); 
                    updateInvoiceData($id, $invoiceNum, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction);
                }
                else if(checkChangesInvoice($invoice, $name, $surname, $companyName, $companyRegNum, $companyTin, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction))
                    updateInvoiceData($id, $invoiceNum, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction);
                
                http_response_code(200);
                echo json_encode("Successfully");
            }else{
                http_response_code(200);
                echo json_encode("No changes");
            }

        }
    
}else http_response_code(404);


