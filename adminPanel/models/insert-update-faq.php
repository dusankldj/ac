<?php
header("Content-type: application/json");
include "../../config/config.php";
include "../../config/connection.php";
include "functions.php";

if($_SERVER['REQUEST_METHOD']=='POST'){
    $id=$_POST['id']??null;
    $role=$_POST['role']??null;

    $qSer=$_POST['txtArea1']??null;
    $qEng=$_POST['txtArea2']??null;
    $answerSer=$_POST['txtArea3']??null;
    $answerEng=$_POST['txtArea4']??null;

    if($role=="buttonUpdateFaq"){
        $faq=getFaqByID($id);
        if($faq->question_srb==$qSer && $faq->question_eng==$qEng && $faq->answer_srb==$answerSer && $faq->answer_eng==$answerEng){
            http_response_code(409);//source already exists
            echo json_encode("Data didn't changed");
        }else{
            updateLastmodInSitemap($sitemapPath, $homeURL);
            updateLastmodInSitemap($sitemapPath, $faqURL);

            updateFaq($qSer, $qEng, $answerSer, $answerEng, $id);
            http_response_code(200);
            echo json_encode("Successfully");
        }
    }else if($role=="buttonInsertFaq"){
        updateLastmodInSitemap($sitemapPath, $homeURL);
        updateLastmodInSitemap($sitemapPath, $faqURL);
        
        insertFaq($qSer, $qEng, $answerSer, $answerEng);
        http_response_code(200);
        echo json_encode("Successfully");
    }
}else http_response_code(404);