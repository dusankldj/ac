<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

//proveriti gde se koristi apsolutna putanja
require $_SERVER['DOCUMENT_ROOT']."/vezbanje/project/vendor/autoload.php";
require_once $_SERVER['DOCUMENT_ROOT']."/vezbanje/project/config/connection.php";

function getPrices(){
    global $conn;

    $query="SELECT 
        sc.id AS category_id,
        sc.name AS category_name_srb,
        sc.name_eng AS category_name_eng,
        s.id AS service_id,
        s.name AS service_name_srb,
        s.name_eng AS service_name_eng,
        s.note_srb AS service_note_srb,
        s.note_eng AS service_note_eng,
        sp.price,
        sp.new_price
    FROM service_prices sp
    JOIN services s 
        ON sp.service_id = s.id
    JOIN services_categories sc 
        ON sp.service_category_id = sc.id
    WHERE sc.is_active=1 AND s.is_active=1
    ORDER BY sc.id, s.id;";

    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getCompanyData(){
    global $conn;

    $query="SELECT * FROM company";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetch();
}

function getDataForFooter(){
    global $conn;

    $query="SELECT c.company_name AS company, c.reg_number AS regNum, c.tin AS tin, c.email AS email, c.telephone AS phone,
    wh.days AS day, wh.open_time AS opens, wh.close_time AS closes FROM company AS c INNER JOIN working_hour AS wh ON c.id=wh.company_id";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getAllFAQ(){
    global $conn;

    $query="SELECT * FROM faq";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getAllCategories(){
    global $conn;
    
    $query="SELECT * FROM services_categories WHERE is_active=1";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getCompanyMail(){
    global $conn;

    $query="SELECT email FROM company";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetch();
}

function getCompanyContact(){
    global $conn;

    $query="SELECT telephone, email from company";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetch();
}