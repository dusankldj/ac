<?php
    require_once __DIR__."/parts_of_admin_panel/head.php";
    
    unset($_SESSION['errors']);
    $name=$_SESSION['name']??null;
    
    if(isset($_SESSION['name']) && $_SESSION['role_id']!="1"){
        header("Location: ../index.php");//promeniti posle kad dodje do izmene direktorijuma
        exit;
    }
    if(!isset($_SESSION['name'])){
        header("Location: adminLogin.php");
        exit;
    }
?>

<!--ovo smestiti u neku home stranicu-->
<!--<h1 class="text-center my-3"><span id="welcomeAdmin"></span>&nbsp;<?=$name?>!</h1>-->

<!--router-->
<?php
    $urlParameter=$_GET['page']??null;

    if($name == "temp" && $urlParameter != "accSettings") {
        header("Location: home.php?page=accSettings");
        exit;
    }

    $name=$_SESSION['name']??null;//ime temp ako je usao pomocu otp tokena

    require_once __DIR__."/parts_of_admin_panel/navigation.php";

    if($urlParameter=="accSettings")
        require_once "pages/accountSettings.php";

    if($name=="temp")//da uvek redirektuje na change password ako je usao pomocu otp tokena
        require_once "pages/accountSettings.php";
    
    //zbog if za page u js-u ne radi zabrana redirekcije kada smo temp
    if($urlParameter=="services")
        require_once "pages/servicesPage.php";
    if($urlParameter=="faq")
        require_once "pages/faq.php";
    if($urlParameter=="company")
        require_once "pages/updateCompanyData.php";
    if($urlParameter=="insertUpdateFaq")
        require_once "pages/insertUpdateFaq.php";
    if($urlParameter=="home")
        require_once "pages/homePage.php";

    //stranice koje postoje ali ne trebaju biti u navMenu
    if($urlParameter=="insertUpdateServiceCategory")
        require_once "pages/insertUpdateServiceCategory.php";
    if($urlParameter=="insertUpdateService")
        require_once "pages/insertUpdateService.php";
    if($urlParameter=="insertUpdateInvoicePerson")
        require_once "pages/insertUpdateInvoiceForPerson.php";
    if($urlParameter=="insertUpdateInvoiceCompany")
        require_once "pages/insertUpdateInvoiceForCompany.php";
?>


<?php
    require_once __DIR__ . "/parts_of_admin_panel/footer.php";
?>