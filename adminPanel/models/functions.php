<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require "../../vendor/autoload.php";
require_once "../../config/connection.php";

function getUserByUsrName($username){
    global $conn;

    $query="SELECT username, password, name, role_id, email FROM users 
    WHERE username=:usrname";
    $select=$conn->prepare($query);
    $select->bindParam(":usrname", $username);
    $select->execute();

    return $select->fetch();
}

function updateAdminPass($username, $newPass){
    global $conn;

    $query="UPDATE users SET password=:newP WHERE username=:usrName";
    $update=$conn->prepare($query);
    $update->bindParam(":newP", $newPass);
    $update->bindParam(":usrName", $username);
    
    $update->execute();
}

function getUserByMail($email){
    global $conn;

    $query="SELECT usr.user_id AS user_id, usr.username AS username, usr.password AS password, usr.name AS name, usr.surname AS surname, usr.email AS email, usr.account_created_at AS createdAt, usr.telephone AS telephone
    FROM users AS usr
    INNER JOIN user_role AS ur ON usr.role_id=ur.id
    WHERE usr.email=:mail 
    AND ur.role_name LIKE 'admin' ";
    $select=$conn->prepare($query);
    $select->bindParam(":mail", $email);
    $select->execute();

    return $select->fetch();
}

function getUsersIDByMail($email){
    global $conn;

    $query="SELECT user_id FROM users WHERE email=:mail";
    $select=$conn->prepare($query);
    $select->bindParam(":mail", $email);
    $select->execute();

    return $select->fetch(PDO::FETCH_COLUMN);
}

//da nadje ako postoji neki user sa zadatim username/email
function getUsersByMailAndUserName($username, $email){
    global $conn;

    $query="SELECT * FROM users 
            WHERE username=:usrName OR email=:mail";
    $select=$conn->prepare($query);
    $select->bindParam(":usrName", $username);
    $select->bindParam(":mail", $email);
    $select->execute();

    return $select->fetchAll()?? "";
}

function updateAdminsData($name, $surname, $username, $email, $phone, $usersEmail){
    global $conn;

    $query="UPDATE users SET 
    username=:usrName, name=:name, surname=:surname, email=:email, telephone=:telephone
    WHERE email=:usersEmail";
    $update=$conn->prepare($query);
    $update->bindParam(":name", $name);
    $update->bindParam(":surname", $surname);
    $update->bindParam(":usrName", $username);
    $update->bindParam(":email", $email);
    $update->bindParam(":telephone", $phone);
    $update->bindParam(":usersEmail", $usersEmail);
    $update->execute();
}

//token
function sendOtpToken($email){
    global $conn;
    

    $token=createRandomToken();
    $expiryTime = (new DateTime())->add(new DateInterval('PT15M'))->format('Y-m-d H:i:s');
    
    $userID=getUsersIDByMail($email);

    if(tokenExsists($userID))
        return "Token already exists, check your mail";
    else{
        //upis tokena u bazu
        $query="INSERT INTO otp_token (token, expiration, user_id)
           VALUES(:t, :e, :uID)";
        $insert=$conn->prepare($query);
        $insert->bindParam(":t", $token);
        $insert->bindParam(":e", $expiryTime);
        $insert->bindParam(":uID", $userID);
        $insert->execute();

        //PHPMailer+SMTP
        $mail = new PHPMailer(true);
        try {
            // Server settings
            $mail->isSMTP();
            $mail->Host = 'smtp.gmail.com';
            $mail->SMTPAuth = true;
            $mail->Username = 'djokicdusan03@gmail.com'; // tvoj gmail
            $mail->Password = 'dvlj jvnl snrc lxyy ';    
            $mail->SMTPSecure = 'tls';
            $mail->Port = 587;

            // Recipients
            $mail->setFrom('djokicdusan03@gmail.com', 'Air conditioning');
            $mail->addAddress($email);

            // Content
            $mail->isHTML(true);
            $mail->Subject = 'Reset password';
            $mail->Body    = "Here is your one-time password reset code. It'll be active for 15 minutes, so make sure you'll change your password.
            \nTOKEN: ".$token;

            $mail->send();
        } catch (Exception $e) {
            error_log("Mailer error: {$mail->ErrorInfo}");
            return false;
        }
    }
}

function createRandomToken(){
    $characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    $token = '';
    $maxIndex = strlen($characters) - 1;

    for($i=0;$i<6;$i++)
        $token.=$characters[random_int(0, $maxIndex)];
    return $token;
}

function tokenExsists($userID){
    global $conn;

    $query="SELECT * FROM otp_token WHERE user_id=:uID";
    $select=$conn->prepare($query);
    $select->bindParam(":uID", $userID);
    $select->execute();

    if($select->rowCount()>0)
        return true;
    else return false;
}

function deleteTokenByID($id){
    global $conn;

    $query="DELETE FROM otp_token WHERE id=:tokenID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":tokenID", $id);
    $delete->execute();
}

function getTokenRowByMail($email){
    global $conn;
    $query="SELECT * FROM otp_token AS ot INNER JOIN
    users AS usr ON ot.user_id=usr.user_id
    WHERE usr.email=:mail";

    $select=$conn->prepare($query);
    $select->bindParam(":mail", $email);
    $select->execute();

    return $select->fetch();
}

//pokusati iskoristiti na home.php u AdminPanel-u
function tokenIsValid($email, $tokenObj){
    global $conn;

    $expTime=$tokenObj->expiration;
    $expDateTime=new DateTime($expTime);
    $nowDateTime=new DateTime("now");

    $difference=$nowDateTime->diff($expDateTime);
    $minutesDiff = ($difference->days * 24 * 60) + ($difference->h * 60) + $difference->i;

    $message="";

    if($difference->invert == 1 && $minutesDiff > 0)
        return false;
    else return true;
}

function checkTokenValidation($email, $codeToCheck){
    global $conn;

    $tokenObj=getTokenRowByMail($email);
    $message="";
    if(!tokenIsValid($email, $tokenObj)){
        $message="Token expired, go step back and request a new one";
        deleteTokenByID($tokenObj->id);
    }
    else{
        if($codeToCheck!=$tokenObj->token)
            $message="Incorrect token";
    }
    return $message;
}

function getServiceCategories(){
    global $conn;

    $query="SELECT sc.id AS id, sc.name AS name_srb, sc.name_eng AS name_eng
            FROM services_categories AS sc WHERE sc.is_active=1";
    $query=$conn->prepare($query);
    $query->execute();

    return $query->fetchAll();
}

function getServices(){
    global $conn;

    $query="SELECT sc.name AS category_name_srb, sc.name_eng AS category_name_eng, 
           sp.price AS price, sp.new_price AS new_price, s.name AS service_name_srb, s.name_eng AS service_name_eng, 
           s.note_srb AS note_srb, s.note_eng AS note_eng, s.id AS service_id
           FROM services_categories AS sc INNER JOIN service_prices AS sp ON sc.id=sp.service_category_id INNER JOIN
           services AS s ON sp.service_id=s.id WHERE s.is_active=1";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getCategoryById($id){
    global $conn;

    $query="SELECT * FROM services_categories WHERE id=:cID";
    $select=$conn->prepare($query);
    $select->bindParam(":cID", $id);
    $select->execute();

    return $select->fetch();
}

function getCategoryRowByID($id){
    global $conn;

    $query="SELECT * FROM services_categories WHERE id=:id";
    $select=$conn->prepare($query);
    $select->bindParam(":id", $id);
    $select->execute();

    return $select->fetch();
}

function getCategoriesByName($srb, $eng, $id){
    global $conn;

    $query="SELECT * FROM services_categories WHERE is_active=1 AND (name=:ser OR name_eng=:eng) AND NOT id=:id";
    $select=$conn->prepare($query);
    $select->bindParam(":ser", $srb);
    $select->bindParam(":eng", $eng);
    $select->bindParam(":id", $id);
    $select->execute();

    return $select->fetchAll();
}

function updateCategory($srb, $eng, $id){
    global $conn;

    $query="UPDATE services_categories SET name=:srb ,name_eng=:eng WHERE id=:id";
    $update=$conn->prepare($query);
    $update->bindParam(":srb", $srb);
    $update->bindParam(":eng", $eng);
    $update->bindParam(":id", $id);
    $update->execute();
}

function insertCategory($srb, $eng){
    global $conn;

    $query="INSERT INTO services_categories(name, name_eng) VALUES (:ser, :eng)";
    $insert=$conn->prepare($query);
    $insert->bindParam(":ser", $srb);
    $insert->bindParam(":eng", $eng);
    $insert->execute();
}

//dohvatanje svih id-eva service-a po kategoriji
function getServiceIdsByCategory($id){
    global $conn;

    $query = "SELECT service_id FROM service_prices WHERE service_category_id = :id";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":id", $id);
    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

/* izbrisati u slucaju uspesne implementacije soft-delete an AdminPanel-u
function deleteServicePricesByCatID($id){
    global $conn;

    $query = "DELETE FROM service_prices WHERE service_category_id = :id";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":id", $id);
    $stmt->execute();
}
*/

function deleteCategoryByID($id){
    global $conn;

    $query="UPDATE services_categories
            SET is_active=0 
            WHERE id=:id";
    $delete=$conn->prepare($query);
    $delete->bindParam(":id", $id);
    $delete->execute();
}

function deleteServicesByIds($ids){
    global $conn;

    if(empty($ids)) return;

    $in = implode(",", array_fill(0, count($ids), "?"));
    $query = "UPDATE services
        SET is_active=0
        WHERE id IN ($in)";
    $stmt = $conn->prepare($query);
    $stmt->execute($ids);
}

function getServiceByID($id){
    global $conn;

    $query="SELECT s.name AS name, s.name_eng AS name_eng, 
    s.note_srb AS note_srb, s.note_eng AS note_eng, sp.price AS price,
    sp.new_price AS new_price, sp.service_category_id AS category_id
    FROM services AS s INNER JOIN service_prices AS sp ON s.id=sp.service_id
    WHERE s.id=:sID";
    $select=$conn->prepare($query);
    $select->bindParam(":sID", $id);
    $select->execute();

    return $select->fetch();
}

function getAllCategories(){
    global $conn;
    
    $query="SELECT * FROM services_categories WHERE is_active=1";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getServiceNameDuplicate($name_srb, $name_eng, $id){
    global $conn;

    $query="SELECT * FROM services WHERE (name LIKE :ns OR name_eng LIKE :ne OR name LIKE :ne OR name_eng LIKE :ns)
            AND is_active=1 AND NOT id=:sID";
    $select=$conn->prepare($query);
    $select->bindParam(":ns", $name_srb);
    $select->bindParam(":ne", $name_eng);
    $select->bindParam(":sID", $id);
    $select->execute();

    return $select->fetchAll();
}

function updateService($name_srb, $name_eng, $id, $noteSrb, $noteEng){
    global $conn;

    $query="UPDATE services SET name=:srb, name_eng=:eng , note_srb=:ns, note_eng=:ne
            WHERE id=:serviceID";
    $update=$conn->prepare($query);
    $update->bindParam(":srb", $name_srb);
    $update->bindParam(":eng", $name_eng);
    $update->bindParam(":ns", $noteSrb);
    $update->bindParam(":ne", $noteEng);
    $update->bindParam(":serviceID", $id);
    $update->execute();
}

function updateServicePrice($price, $discount, $categoryID, $serviceID){
    global $conn;

    $query="UPDATE service_prices SET price=:price, new_price=:new,
            service_category_id=:catID WHERE service_id=:sID";
    $update=$conn->prepare($query);
    $update->bindParam(":price", $price);
    $update->bindParam(":new", $discount);
    $update->bindParam(":catID", $categoryID);
    $update->bindParam(":sID", $serviceID);
    $update->execute();
}

function getMaxServiceID(){
    global $conn;
    
    $query = "SELECT MAX(id) AS max_id FROM services";
    $stmt = $conn->prepare($query);
    $stmt->execute();

    $result = $stmt->fetch(PDO::FETCH_OBJ);

    return $result ? $result->max_id : null;
}

function insertNewService($srb, $eng, $noteSrb, $noteEng){
    global $conn;

    $query="INSERT INTO services(name, name_eng, note_srb, note_eng) 
            VALUES (:srb, :eng, :ns, :ne)";
    $insert=$conn->prepare($query);
    $insert->bindParam(":srb", $srb);
    $insert->bindParam(":eng", $eng);
    $insert->bindParam(":ns", $noteSrb);
    $insert->bindParam(":ne", $noteEng);
    $insert->execute();
}

function insertServicePrice($price, $discountPrice, $categoryID, $serviceID){
    global $conn;

    $query="INSERT INTO service_prices (price, new_price, service_category_id, service_id) 
    VALUES (:p, :dp, :catID, :sID)";
    $insert=$conn->prepare($query);
    $insert->bindParam(":p", $price);
    $insert->bindParam(":dp", $discountPrice);
    $insert->bindParam(":catID", $categoryID);
    $insert->bindParam(":sID", $serviceID);
    $insert->execute();
}

/*izbrisati u sucaju uspesne implementacije soft delete-a
function deleteServicePrice($id){
    global $conn;

    $query="DELETE FROM service_prices WHERE service_id=:sID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":sID", $id);
    $delete->execute();
}*/


function deleteService($id){
    global $conn;

    $query="UPDATE services 
        SET is_active=0
        WHERE id=:sID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":sID", $id);
    $delete->execute();
}

function getCompanyData(){
    global $conn;

    $query="SELECT * FROM company";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetch();
}

//menjamo i podatke o slici
function updateCompanyData1($name, $reg, $tin, $established, $path, $alt, $email, $phone, $image_name){
    global $conn;

    $query="UPDATE company SET company_name=:name, reg_number=:regNum, tin=:tin,
    established_at=:established, image_path=:imgPath, image_alt=:imgAlt, 
    email=:mail, telephone=:p, image_name=:imgName";
    $update=$conn->prepare($query);
    $update->bindParam(":name", $name);
    $update->bindParam(":regNum", $reg);
    $update->bindParam(":tin", $tin);
    $update->bindParam(":established", $established);
    $update->bindParam(":imgPath", $path);
    $update->bindParam(":imgAlt", $alt);
    $update->bindParam(":mail", $email);
    $update->bindParam(":p", $phone);
    $update->bindParam(":imgName", $image_name);
    $update->execute();
}

//bez promene na slici
function updateCompanyData2($name, $reg, $tin, $established, $email, $phone){
    global $conn;

    $query="UPDATE company SET company_name=:n, reg_number=:regNum, tin=:tin,
    established_at=:established, email=:mail, telephone=:p";
    $update=$conn->prepare($query);
    $update->bindParam(":n", $name);
    $update->bindParam(":regNum", $reg);
    $update->bindParam(":tin", $tin);
    $update->bindParam(":established", $established);
    $update->bindParam(":mail", $email);
    $update->bindParam(":p", $phone);
    $update->execute();
}

function getWorkingHours(){
    global $conn;

    $query="SELECT * FROM working_hour";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function convertToTime($value){
    $value = preg_replace('/\D/', '', $value);

    if ($value=='') return null;

    $hour = (int)$value;

    if ($hour < 0 || $hour > 24) 
        return null; // ili baci exception, kako želiš
    
    return sprintf("%02d:00:00", $hour);
}

function updateWorkHourRow($open_time, $close_time, $days){
    global $conn;

    $query="UPDATE working_hour SET open_time=:ot, close_time=:ct WHERE days LIKE :d";
    $update=$conn->prepare($query);
    $update->bindParam(":ot", $open_time);
    $update->bindParam(":ct", $close_time);
    $update->bindParam(":d", $days);
    $update->execute();
}

function getAllFAQ(){
    global $conn;

    $query="SELECT * FROM faq";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function deleteFaqByID($id){
    global $conn;

    $query="DELETE FROM `faq` WHERE id=:faqID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":faqID", $id);
    $delete->execute();
}

function getFaqByID($id){
    global $conn;

    $query="SELECT * FROM faq WHERE id=:fID";
    $select=$conn->prepare($query);
    $select->bindParam(":fID", $id);
    $select->execute();

    return $select->fetch();
}

function updateFaq($qSer, $qEng, $aSer, $aEng, $id){
    global $conn;

    $query="UPDATE faq SET question_srb=:qSer, answer_srb=:aSrb, question_eng=:qEng, answer_eng =:aEng WHERE id=:id";
    $update=$conn->prepare($query);
    $update->bindParam(":qSer", $qSer);
    $update->bindParam(":aSrb", $aSer);
    $update->bindParam(":qEng", $qEng);
    $update->bindParam(":aEng", $aEng);
    $update->bindParam(":id", $id);
    $update->execute();
}

function insertFaq($qSer, $qEng, $aSer, $aEng){
    global $conn;

    $query="INSERT INTO faq(question_srb, answer_srb, question_eng, answer_eng) 
    VALUES (:qS, :aS, :qE, :aE)";
    $update=$conn->prepare($query);
    $update->bindParam(":qS", $qSer);
    $update->bindParam(":aS", $aSer);
    $update->bindParam(":qE", $qEng);
    $update->bindParam(":aE", $aEng);
    $update->execute();
}

function getAllInvoices(){
    global $conn;

    $query="SELECT inv.id AS id, inv.invoice_number AS inv_number, inv.status AS status, inv.total AS total, c.name AS name, c.surname AS surname,
    c.company_name AS company_name, s.name AS street, a.house_number AS house_number, n.name AS neighborhood,
    inv.created_at AS inv_created_at, inv.status AS status, c.type AS customer_type 
    FROM invoice AS inv INNER JOIN customers AS c ON inv.customer_id=c.id INNER JOIN address AS a
    ON c.address_id=a.id INNER JOIN street AS s ON a.street_id=s.id INNER JOIN neighborhood AS n ON
    a.neighborhood_id=n.id WHERE 1=1";
    $select=$conn->prepare($query);
    $select->execute();

    return $select->fetchAll();
}

function getInvoiceByID($id){
    global $conn;
    
    $query="SELECT inv.id AS id, inv.customer_id AS customer_id, inv.invoice_number AS inv_number , inv.status AS status, 
    inv.notes AS note, inv.deduction AS deduction, inv.material_price AS materialPrice, c.name AS name, c.surname AS surname,
    c.company_name AS company_name, c.reg_num AS regNum, c.tin AS tin, s.name AS street, a.house_number AS house_number, n.name AS neighborhood,
    inv.created_at AS inv_created_at, inv.status AS status, m.name AS municipality 
    FROM invoice AS inv INNER JOIN customers AS c ON inv.customer_id=c.id INNER JOIN address AS a
    ON c.address_id=a.id INNER JOIN street AS s ON a.street_id=s.id INNER JOIN neighborhood AS n ON
    a.neighborhood_id=n.id INNER JOIN municipality AS m ON n.municipality_id=m.id WHERE inv.id=:iID";
    $select=$conn->prepare($query);
    $select->bindParam(":iID", $id);
    $select->execute();

    return $select->fetchAll();
}

function getInvoiceItemsByID($id, $lang){
    global $conn;

    if($lang=="srb")
        $columnName="name";
    else if($lang=="eng")
        $columnName="name_eng";

    $query="SELECT s.id AS id, invI.quantity AS quantity, invI.id AS itemID, s.$columnName AS name
    FROM invoice_items AS invI INNER JOIN services AS s ON invI.service_id=s.id
    WHERE invI.invoice_id=:id";
    $select=$conn->prepare($query);
    $select->bindParam(":id", $id);
    $select->execute();

    return $select->fetchAll();
}

function getMaxInvoiceNum(){
    global $conn;

    $currentYear = date("Y");

    $query = "
        SELECT MAX(CAST(SUBSTRING_INDEX(invoice_number, '-', -1) AS UNSIGNED)) AS last_number
        FROM invoice
        WHERE invoice_number LIKE '{$currentYear}-%'";

    $stmt = $conn->query($query);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    $lastNumber = $row['last_number'];

    if($lastNumber == null) {
        // nema nijedne fakture ove godine → počinje od 001
        $newInvoiceNumber = $currentYear . "-001";
    }else{
        // postoji → povećaj za 1 i formatiraj na 3 cifre
        $next = str_pad($lastNumber + 1, 3, "0", STR_PAD_LEFT);
        $newInvoiceNumber = $currentYear . "-" . $next;
    }

    return $newInvoiceNumber;
}

function getCustomerByID($invoiceID){
    global $conn;

    $query="SELECT customer_id AS id FROM invoice WHERE id=:iID";
    $select=$conn->prepare($query);
    $select->bindParam(":iID", $invoiceID);
    $select->execute();

    return $select->fetch();
}

function getCustomersByName($word){
    global $conn;

    $query = "SELECT name FROM customers WHERE name LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getCustomersByCompanyName($word){
    global $conn;

    $query = "SELECT company_name, reg_num, tin FROM customers WHERE company_name LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getCustomersBySurname($word){
    global $conn;

    $query = "SELECT surname FROM customers WHERE surname LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getCustomersByAddress($word){
    global $conn;

    $query = "SELECT name AS street_name FROM street WHERE name LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getCustomersByNeighborhood($word){
    global $conn;

    $query = "SELECT name AS neighborhood_name FROM neighborhood WHERE name LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getCustomersByMunicipacility($word){
    global $conn;

    $query = "SELECT name AS municipality_name FROM municipality WHERE name LIKE :w";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function getPriceListItemByName($word, $lang){
    global $conn;

    if($lang=="srb") 
        $columnName="name";
    else if($lang=="eng") 
        $columnName="name_eng";

    $query = "SELECT $columnName AS name, id  FROM services WHERE $columnName LIKE :w AND is_active=1";
    $select = $conn->prepare($query);

    $param = "%$word%";
    $select->bindParam(":w", $param, PDO::PARAM_STR);

    $select->execute();
    return $select->fetchAll(PDO::FETCH_ASSOC);
}

function checkChangesInvoice($invoice, $name, $surname, $companyName, $companyRegNum, $companyTin, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction){
    if($invoice->name==$name && $invoice->surname==$surname && $invoice->company_name==$companyName && $invoice->regNum==$companyRegNum && $invoice->tin==$companyTin && $invoice->materialPrice==$materialPrice && $invoice->street==$street &&
        $invoice->house_number==$houseNum && $invoice->neighborhood==$neighborhood && $invoice->municipality==$municipality &&
        $invoice->status==$normalizedStatus && $invoice->note==$note && $invoice->deduction==$deduction)
            return false;
        else return true;
}

function checkChangesInvoiceItems($invoice_items, $items){
    // 1) Različit broj stavki → promena
    if (count($invoice_items) != count($items)) 
        return true;
    

    // 2) Sortiramo oba niza po ID da bi poređenje bilo po redu
    usort($items, function($a, $b) { return $a["id"] <=> $b["id"]; });
    usort($invoice_items, function($a, $b) { return $a->id <=> $b->id; });

    // 3) Upoređujemo stavku po stavku
    foreach ($items as $i => $item) {

        $db = $invoice_items[$i];

        // upoređujemo ID
        if (intval($item["id"]) != intval($db->id)) 
            return true;
        

        // upoređujemo quantity
        if (intval($item["quantity"]) != intval($db->quantity)) 
            return true;
        

        // upoređujemo ime (case sensitive, ali možeš staviti strtolower)
        if ($item["serviceName"] != $db->name) 
            return true;
        
    }

    // Ako ništa nije različito → nema promene
    return false;
}

function checkInvoiceItems($invoiceItems, $lang){
    global $conn;

    if($lang=="srb")
        $columnName="name";
    else if($lang=="eng")
        $columnName="name_eng";

    $allowedColumns = ['name', 'name_eng'];
    if(!in_array($columnName, $allowedColumns)) {
        return false;
    }

    foreach ($invoiceItems as $item) {
        if (!isset($item['serviceName'])) 
            return false; 

        $name = $item['serviceName'];

        // PDO prepared statement
        $stmt = $conn->prepare("SELECT COUNT(*) as cnt FROM services WHERE $columnName = :name");
        $stmt->bindValue(':name', $name, PDO::PARAM_STR);
        $stmt->execute();

        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row['cnt'] == 0) 
            return false;
    }

    return true;  
}

function getInvoiceItemsPricesByID($id){
    global $conn;

    $query="SELECT invI.quantity AS quantity, sp.new_price AS new_price, sp.price AS price
    FROM invoice_items AS invI INNER JOIN services AS s ON invI.service_id=s.id INNER JOIN
    service_prices AS sp ON s.id=sp.service_id
    WHERE invI.invoice_id=:id";

    $select=$conn->prepare($query);
    $select->bindParam(":id", $id);
    $select->execute();

    return $select->fetchAll();
}

function updateInvoiceItems($items, $invoiceID){
    global $conn;

    $query="UPDATE invoice_items 
            SET quantity = :q, service_id = :sID 
            WHERE invoice_id = :iID AND id = :itemID";

    $update=$conn->prepare($query);

    foreach($items as $item){
        $update->bindParam(":q", $item["quantity"]);
        $update->bindParam(":sID", $item["id"]);           
        $update->bindParam(":itemID", $item["itemID"]);       
        $update->bindParam(":iID", $invoiceID);

        $update->execute();
    }
}

function getMunicipalityIDByName($name){
    global $conn;

    $query="SELECT id FROM municipality WHERE name=:n";

    $select=$conn->prepare($query);
    $select->bindParam(":n", $name);
    $select->execute();
    $row=$select->fetch(PDO::FETCH_ASSOC);

    return $row ? $row["id"]:false;
}

function neighborhoodExists($neighborhood){
    global $conn;

    $query="SELECT id, name FROM neighborhood WHERE name = :n";

    $select=$conn->prepare($query);
    $select->bindParam(":n", $neighborhood);
    $select->execute();

    $row = $select->fetch(PDO::FETCH_ASSOC);

    return $row ? $row["id"] : false;
}

function updateNeighborhood($hoodID, $clientID){
    global $conn;

    $query="UPDATE address AS a INNER JOIN customers AS c ON 
    a.id=c.address_id
    SET a.neighborhood_id=:hoodID
    WHERE c.id=:cID";

    $update=$conn->prepare($query);
    $update->bindParam(":hoodID", $hoodID);
    $update->bindParam(":cID", $clientID);
    $update->execute();
}

function updateNeighboorhoodsMunicipality($id, $name){
    global $conn;

    $query="UPDATE neighborhood SET municipality_id=:id
    WHERE name LIKE :n";

    $update=$conn->prepare($query);
    $update->bindParam(":id", $id);
    $update->bindParam(":n", $name);
    $update->execute();
}

function insertMunicipality($name){
    global $conn;
    
    $query="INSERT INTO municipality (name) VALUES (:n)";
    $insert=$conn->prepare($query);
    $insert->bindParam(":n", $name);
    $insert->execute();
}

function insertNeighborhood($neighborhood, $municipality){
    global $conn;

    if(getMunicipalityIDByName($municipality))
        $municipalityID=getMunicipalityIDByName($municipality);
    else{
        insertMunicipality($municipality);

        $municipalityID=getMunicipalityIDByName($municipality);
        updateNeighboorhoodsMunicipality($municipalityID, $neighborhood);
    }

    $query="INSERT INTO neighborhood(name, municipality_id) VALUES (:n, :mID)";
    $insert=$conn->prepare($query);
    $insert->bindParam(":n", $neighborhood);
    $insert->bindParam(":mID", $municipalityID);
    $insert->execute();
}

function getLastNeighborhoodID() {
    global $conn;

    $query = "SELECT MAX(id) AS last_id FROM neighborhood";
    $stmt = $conn->prepare($query);
    $stmt->execute();

    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    return $row ? intval($row["last_id"]) : null;
}

function updateAddress($clientID, $neighborhoodID){
    global $conn;

    $query="UPDATE address AS a INNER JOIN customers AS c ON
    a.id=c.address_id
    SET neighborhood_id=:nID WHERE c.id=:cID";

    $update=$conn->prepare($query);
    $update->bindParam(":nID", $neighborhoodID);
    $update->bindParam(":cID", $clientID);
    $update->execute();
}

function updateInvoiceData($invoiceID, $invoiceNum, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction){
    global $conn;

    //region update invoice
    $queryInvoice="UPDATE invoice SET 
    created_at=:d, status=:s, notes=:n,
    total=:total, deduction=:deduction, material_price=:mp 
    WHERE invoice_number=:invNum";

    $now = date("Y-m-d H:i:s");

    $materialPrice = ($materialPrice === "" || $materialPrice === null) ? null : floatval($materialPrice);
    $deduction     = ($deduction === "" || $deduction === null) ? null : floatval($deduction);

    $invItems=getInvoiceItemsPricesByID($invoiceID);
    $sum=0;

    foreach($invItems as $item){
        if($item->new_price!=null)
            $sum+=$item->new_price*$item->quantity;
        else $sum+=$item->price*$item->quantity;
    }

    if($deduction!=null)
        $sum-=$deduction;
    if($materialPrice!=null)
        $sum+=$materialPrice;

    if($materialPrice=="0" || $materialPrice=="0.00" || $materialPrice=="")
        $materialPrice=null;
    if($deduction=="0" || $deduction=="0.00" || $deduction=="")
        $deduction=null;
    
    $updateInvoice=$conn->prepare($queryInvoice);
    $updateInvoice->bindParam(":d", $now);
    $updateInvoice->bindParam(":s", $status);
    $updateInvoice->bindParam(":n", $note);
    $updateInvoice->bindParam(":total", $sum);
    $updateInvoice->bindParam(":deduction", $deduction);
    $updateInvoice->bindParam(":mp", $materialPrice);
    $updateInvoice->bindParam(":invNum", $invoiceNum);
    $updateInvoice->execute();
    //endregion

    //region update customer
    $queryCustomer="UPDATE customers SET 
    name=:n, surname=:s, company_name=:cn, reg_num=:regNum, tin=:tin 
    WHERE id=:id";

    $updateCustomer=$conn->prepare($queryCustomer);
    $updateCustomer->bindParam(":n", $name);
    $updateCustomer->bindParam(":s", $surname);
    $updateCustomer->bindParam(":cn", $companyName);
    $updateCustomer->bindParam(":regNum", $companyRegNum);
    $updateCustomer->bindParam(":tin", $companyTin);
    $updateCustomer->bindParam(":id", $clientID);
    $updateCustomer->execute();
    //endregion

    //region update street
    $queryStreet="UPDATE street AS s INNER JOIN address AS a ON
    s.id=a.street_id INNER JOIN customers AS c ON a.id=c.address_id
    SET s.name=:n
    WHERE c.id=:customer_id";

    $updateStreet=$conn->prepare($queryStreet);
    $updateStreet->bindParam(":n", $street);
    $updateStreet->bindParam(":customer_id", $clientID);
    $updateStreet->execute();
    //endregion

    //region update house number
    $queryHouseNum="UPDATE address AS a INNER JOIN customers AS c ON a.id=c.address_id
    INNER JOIN invoice AS i ON c.id=i.customer_id SET a.house_number=:hn
    WHERE i.id=:iID";
    $updateHouseNum=$conn->prepare($queryHouseNum);
    $updateHouseNum->bindParam(":hn", $houseNum);
    $updateHouseNum->bindParam(":iID", $invoiceID);
    $updateHouseNum->execute();
    //endregion
    
    //region update neighborhood
    if(neighborhoodExists($neighborhood)){
        $hoodID=neighborhoodExists($neighborhood);

        updateNeighborhood($hoodID, $clientID);
    }else{
       insertNeighborhood($neighborhood, $municipality);
       
       $last_id=getLastNeighborhoodID();
       updateAddress($clientID, $last_id);
    }
    //endregion
}

function recordExists($tableName, $columnName, $value) {
    global $conn;

    $allowedTables = ['street', 'municipality', 'neighborhood', 'address', 'customers', 'invoice'];
    $allowedColumns = ['name']; 

    if(!in_array($tableName, $allowedTables))
        throw new Exception("Invalid table name!");
    

    if(!in_array($columnName, $allowedColumns))
        throw new Exception("Invalid column name!");
    

    $query = "SELECT id FROM $tableName WHERE $columnName = :value LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(":value", $value);
    $stmt->execute();

    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    return $row ? $row["id"] : false;
}

function getLastID($tableName) {
    global $conn;

    $allowedTables = ['street', 'municipality', 'neighborhood', 'address', 'customers', 'invoice', 'invoice_items'];

    if(!in_array($tableName, $allowedTables))
        throw new Exception("Invalid table name!");

    $query = "SELECT MAX(id) AS max_id FROM $tableName";
    $stmt = $conn->prepare($query);
    $stmt->execute();

    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    return $result['max_id'] ?? null;
}

function addressExist($houseNum, $neighborhoodID, $streetID){
    global $conn;

    $query = "SELECT id FROM address 
              WHERE house_number = :hn
              AND neighborhood_id = :nID
              AND street_id = :sID";

    $select = $conn->prepare($query);
    $select->bindParam(":hn", $houseNum);
    $select->bindParam(":nID", $neighborhoodID);
    $select->bindParam(":sID", $streetID);
    $select->execute();

    $row = $select->fetch(PDO::FETCH_ASSOC);

    return $row ? $row["id"] : false;
}

function personExist($name, $surname, $companyName, $companyRegNum, $companyTin, $addressID){
    global $conn;

    $query="SELECT id FROM customers
    WHERE name LIKE :n AND surname LIKE :s 
    AND company_name LIKE :cn AND reg_num LIKE :regNum AND tin LIKE :tin
    AND address_id=:aID";
    $select=$conn->prepare($query);
    $select->bindParam(":n", $name);
    $select->bindParam(":s", $surname);
    $select->bindParam(":cn", $companyName);
    $select->bindParam(":regNum", $companyRegNum);
    $select->bindParam(":tin", $companyTin);
    $select->bindParam(":aID", $addressID);
    $select->execute();

    $row = $select->fetch(PDO::FETCH_ASSOC);

    return $row ? $row["id"] : false;
}

function insertInvoiceData($invoiceID, $invoiceNum, $type, $status, $name, $surname, $companyName, $companyRegNum, $companyTin, $clientID, $materialPrice, $street, $houseNum, $neighborhood, $municipality, $normalizedStatus, $note, $deduction){
    global $conn;

    //region insert street
    if(!recordExists("street", "name", $street)){
        $queryStreet="INSERT INTO street(name) VALUES (:s)";

        $insertStreet=$conn->prepare($queryStreet);
        $insertStreet->bindParam(":s", $street);
        $insertStreet->execute();

        $streetID=getLastID("street");
    }else $streetID=recordExists("street", "name", $street);
    //endregion

    //region insert municipality
    if(!getMunicipalityIDByName($municipality)){
        $queryMunicipality="INSERT INTO municipality(name) VALUES (:m)";
        $insertMunicipality=$conn->prepare($queryMunicipality);
        $insertMunicipality->bindParam(":m", $municipality);
        $insertMunicipality->execute();

        $municipalityID=getLastID("municipality");
    }else $municipalityID=getMunicipalityIDByName($municipality);
    //endregion

    //region insert neighborhood
    if(!recordExists("neighborhood", "name", $neighborhood)){
        $queryNeighborhood="INSERT INTO neighborhood(name, municipality_id) VALUES (:n, :mID)";
        $insertNeighborhood=$conn->prepare($queryNeighborhood);
        $insertNeighborhood->bindParam(":n", $neighborhood);
        $insertNeighborhood->bindParam(":mID", $municipalityID);
        $insertNeighborhood->execute();

        $neighborhoodID=getLastID("neighborhood");
    }else $neighborhoodID=recordExists("neighborhood", "name", $neighborhood);
    //endregion

    //region insert address
    if(!addressExist($houseNum, $neighborhoodID, $streetID)){
        $queryAddress="INSERT INTO address(house_number, neighborhood_id, street_id) 
        VALUES (:hn, :nID, :sID)";
        $insertAddress=$conn->prepare($queryAddress);
        $insertAddress->bindParam(":hn", $houseNum);
        $insertAddress->bindParam(":nID", $neighborhoodID);
        $insertAddress->bindParam(":sID", $streetID);
        $insertAddress->execute();

        $addressID=getLastID("address");
    }else $addressID=addressExist($houseNum, $neighborhoodID, $streetID);
    //endregion

    //region insert person-customer
    if(!personExist($name, $surname, $companyName, $companyRegNum, $companyTin, $addressID)){
        $queryPerson="INSERT INTO customers(type, name, surname, company_name, reg_num, tin, address_id) VALUES 
        (:t, :n, :s, :cn, :regNum, :tin, :aID)";
        $insertPerson=$conn->prepare($queryPerson);
        $insertPerson->bindParam(":t", $type);
        $insertPerson->bindParam(":n", $name);
        $insertPerson->bindParam(":s", $surname);
        $insertPerson->bindParam(":cn", $companyName);
        $insertPerson->bindParam(":regNum", $companyRegNum);
        $insertPerson->bindParam(":tin", $companyTin);
        $insertPerson->bindParam(":aID", $addressID);
        $insertPerson->execute();

        $personID=getLastID("customers");
    }else
        $personID=personExist($name, $surname, $companyName, $companyRegNum, $companyTin, $addressID);
    //endregion

    //region insert invoice
    if($materialPrice=="" || !$materialPrice || $materialPrice==null)
        $materialPrice=null;
    if($deduction=="" || !$deduction || $deduction==null)
        $deduction=null;

    $invItems=getInvoiceItemsPricesByID($invoiceID);
    $sum=0;

    foreach($invItems as $item){
        if($item->new_price!=null)
            $sum+=$item->new_price*$item->quantity;
        else $sum+=$item->price*$item->quantity;
    }

    if($deduction!=null)
        $sum-=$deduction;
    if($materialPrice!=null)
        $sum+=$materialPrice;

    if($materialPrice=="0" || $materialPrice=="0.00")
        $materialPrice=null;
    if($deduction=="0" || $deduction=="0.00")
        $deduction=null;
    
    $queryInvoice="INSERT INTO invoice(invoice_number, status, notes, total, customer_id, deduction, material_price) 
    VALUES (:invNum, :status, :notes, :total, :cID, :d, :material)";
    $insertInvoice=$conn->prepare($queryInvoice);
    $insertInvoice->bindParam(":invNum", $invoiceNum);
    $insertInvoice->bindParam(":status", $status);
    $insertInvoice->bindParam(":notes", $note);
    $insertInvoice->bindParam(":total", $sum);
    $insertInvoice->bindParam(":cID", $personID);
    $insertInvoice->bindParam(":d", $deduction);
    $insertInvoice->bindParam(":material", $materialPrice);
    $insertInvoice->execute();
    //endregion

}

function insertInvoiceItems($items, $invoiceID){
    global $conn;

    $query="INSERT INTO invoice_items(invoice_id, service_id, quantity) 
    VALUES (:iID, :sID, :q)";

    $insert=$conn->prepare($query);

    foreach($items as $item){
        $insert->bindParam(":iID", $invoiceID);
        $insert->bindParam(":sID", $item["id"]); 
        $insert->bindParam(":q", $item["quantity"]);
                       
        $insert->execute();
    }
}

//možda mogu da se skrate donje dve funkcije u jednu
function deleteInvoiceItems($invoiceID){
    global $conn;

    $query="DELETE FROM invoice_items WHERE invoice_id=:iID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":iID", $invoiceID);
    $delete->execute();
}

function deleteInvoice($invoiceID){
    global $conn;

    $query="DELETE FROM invoice WHERE id=:iID";
    $delete=$conn->prepare($query);
    $delete->bindParam(":iID", $invoiceID);
    $delete->execute();
}

function deleteCustomerAndAddress($customerID){
    global $conn;

    $query = "DELETE c, a
              FROM customers c
              INNER JOIN address a ON c.address_id = a.id
              WHERE c.id = :cID";

    $delete = $conn->prepare($query);
    $delete->bindParam(":cID", $customerID, PDO::PARAM_INT);
    $delete->execute();
}

function getInvoiceInfoForModal($invoiceID){
    global $conn;

    $query="SELECT invoice_number AS invNum, created_at AS createdAt,
    total AS total, deduction, material_price AS material
    FROM invoice 
    WHERE id=:id";

    $select=$conn->prepare($query);
    $select->bindParam(":id", $invoiceID);
    $select->execute();

    return $select->fetchAll();
}

function getItemsForPDF($invoiceID, $lang){
    global $conn;

    if($lang=="srb")
        $columnName="name";
    else if($lang=="eng")
        $columnName="name_eng";

    $query="SELECT ii.quantity AS quantity, s.$columnName AS name, 
    sp.new_price AS new_price, sp.price 
    FROM invoice_items ii INNER JOIN services s ON ii.service_id=s.id
    INNER JOIN service_prices sp ON s.id=sp.service_id
    WHERE ii.invoice_id=:id";
    $select=$conn->prepare($query);
    $select->bindParam(":id", $invoiceID);
    $select->execute();

    return $select->fetchAll();
}

function getInvoiceDataForPDF($invoiceID){
    global $conn;

    $query="SELECT invoice_number, notes, total, deduction, material_price, created_at FROM invoice
    WHERE id=:id";
    $select=$conn->prepare($query);
    $select->bindParam(":id", $invoiceID);
    $select->execute();

    return $select->fetch();
}

function getCustomerDataForPDF($invoiceID){
    global $conn;

    $query="SELECT c.name AS name, c.surname AS surname, c.company_name AS company,
    c.reg_num AS reg_num, c.tin AS tin, s.name AS street, a.house_number AS house_number, 
    n.name AS neighborhood 
    FROM invoice i INNER JOIN customers c ON i.customer_id=c.id INNER JOIN
    address a ON c.address_id=a.id INNER JOIN street s ON a.street_id=s.id
    INNER JOIN neighborhood n ON a.neighborhood_id=n.id 
    WHERE i.id=:id";

    $select=$conn->prepare($query);
    $select->bindParam(":id", $invoiceID);
    $select->execute();

    return $select->fetch();
}

//izmena <lastmod> u sitemap-u nakon operacija u adminPanel-u
function updateLastmodInSitemap($sitemapPath, $targetUrl){
    if (!file_exists($sitemapPath)) 
        return false;

    $xml = simplexml_load_file($sitemapPath);
    if (!$xml) 
        return false;
    

    $updated = false;
    $today = date("Y-m-d");

    // Prođi kroz sve <url> elemente
    foreach ($xml->url as $url) {
        if ((string)$url->loc == $targetUrl) {
            $url->lastmod = $today;
            $updated = true;
            break;
        }
    }

    // Ako ništa nije izmenjeno, nema potrebe da upisujemo
    if (!$updated) 
        return false;

    // Sačuvaj izmene u fajl
    return $xml->asXML($sitemapPath);
}

//izmena <lastmod> u sitemap-u za sve stranice
function updateAllLastmodInSitemap($sitemapPath){
    if (!file_exists($sitemapPath)) 
        return false;

    $xml = simplexml_load_file($sitemapPath);
    if (!$xml)
        return false;

    $today = date("Y-m-d");
    $updated = false;

    foreach ($xml->url as $url) {
        $url->lastmod = $today;
        $updated = true;
    }

    if (!$updated)
        return false;

    return $xml->asXML($sitemapPath);
}