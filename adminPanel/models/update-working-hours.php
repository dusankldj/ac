<?php
header("Content-type: application/json");
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $monFriMin=convertToTime($_POST['monFriMin'])??null;
    $monFriMax=convertToTime($_POST['monFriMax'])??null;
    $satMin=convertToTime($_POST['satMin'])??null;
    $satMax=convertToTime($_POST['satMax'])??null;
    $sunMin=convertToTime($_POST['sunMin'])??null;
    $sunMax=convertToTime($_POST['sunMax'])??null;
    
    $data=getWorkingHours();

    $change = false; 

    if($data[0]->open_time != $monFriMin || $data[0]->close_time != $monFriMax){
        $change = true;
        updateWorkHourRow($monFriMin, $monFriMax, "Mon-Fri");
    }

    if($data[1]->open_time != $satMin || $data[1]->close_time != $satMax){
        $change = true;
        updateWorkHourRow($satMin, $satMax, "Sat");
    }

    if($data[2]->open_time != $sunMin || $data[2]->close_time != $sunMax){
        $change = true;
        updateWorkHourRow($sunMin, $sunMax, "Sun");
    }

    if(!$change){
        http_response_code(200);
        echo json_encode("Data didn't changed");
    }else{
        updateAllLastmodInSitemap($sitemapPath);
        http_response_code(200);
        echo json_encode("Successfully");
    }

    
}else http_response_code(404);