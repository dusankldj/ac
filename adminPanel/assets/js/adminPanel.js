$(document).ready(function(){
    let lang=localStorage.getItem("lang") || "srb";
    loadLanguage(lang);

});


// Klik na "Forgot password?"
$("#forgotLink").on("click", function (e) {
    e.preventDefault();

    // animacija nestajanja login forme
    $("#adminLogIn").addClass("fade-up");

    setTimeout(() => {
      $("#adminLogIn").addClass("d-none").removeClass("fade-up");
      $("#forgotForm").removeClass("d-none").addClass("fade-down");
      $("#emailForgot").focus();
    }, 400);

    $("#errorBlock").addClass('d-none');
});

// Klik na strelicu - povratak ovo moze koristiti i za uspesno pronalazenje email-a
$("#backArrow").on("click", function () {
    $formEmailRecover=$("#forgotForm");
    $formEmailRecover.addClass("fade-up");
    

    setTimeout(() => {
      $("#forgotForm").addClass("d-none").removeClass("fade-up");
      $("#adminLogIn").removeClass("d-none").addClass("fade-down");
      $formEmailRecover[0].reset();
    }, 400);
});

//odabir jezika iz menija
$(document).on("click", ".language-option", function(){
    let lang=$(this).attr('data-val');
    localStorage.setItem("lang", lang);
    loadLanguage(lang);
    window.location.reload();
});

//send email reset password 
$(document).on("click", "#sendResetLink", function(){
    let mail=$("#emailForgot").val();
    
    let objToSend={
        email:mail
    }

    $("#emailErrors").empty().addClass("d-none");

    ajaxCallBack("models/reset-password-processing.php", "post", "json", objToSend, undefined, undefined, function(response){

         $("#forgotForm").addClass("fade-up");
                setTimeout(() => {
                    $("#forgotForm").addClass("d-none").removeClass("fade-up");
                    $("#verifyForm").removeClass("d-none").addClass("fade-down");
                    generateOtpInputs(6); // generiši 6 polja
                    $(".otp-input").eq(0).focus();
                    $("#tokenErrors").hide().addClass("d-none");//!!!test

                    if(response["token_message"])
                        $("#tokenErrors")
                        .stop(true, true)
                        .hide()
                        .removeClass("d-none")
                        .html(response["token_message"])
                        .fadeIn(600);
                }, 400);
    }, function(xhr){
        let errorObj = JSON.parse(xhr.responseText);
        let errorMsg = "";

        if (Array.isArray(errorObj.error)) 
            errorMsg = errorObj.error.join("<br>");
        else
            errorMsg = errorObj.error;
        

        $("#emailErrors")
            .stop(true, true)
            .hide()
            .removeClass("d-none")
            .html(errorMsg)
            .fadeIn(600); 
    });

});

//klik na submit otp code
$(document).on("click", "#confirmOtpCode", function(){
    let mail=$("#emailForgot").val();
    let allOtpCodeInputs=$(".otp-input");
    let otpArray=allOtpCodeInputs.map(function(){
        return $(this).val();
    }).get();//get vraca u klasican JavaScript niz

    let otpCode=otpArray.join('');
    
    let objectToSend={
        code:otpCode,
        email:mail
    }

    ajaxCallBack("models/check-otp-code.php", "post", "json", objectToSend, undefined, undefined, function(response){
        window.location.href="home.php?page=accSettings";
    }, function(xhr){
        let errorObj=JSON.parse(xhr.responseText);
        //console.log(errorObj);
        $("#tokenErrors")
            .stop(true, true)
            .hide()
            .removeClass("d-none")
            .html(errorObj.token_error)
            .fadeIn(600); 
    });   
});

// POVRATAK SA OTP NA EMAIL FORMU 
$(document).on("click", "#backArrowCode", function () {
    let verifyForm=$("#verifyForm");
    verifyForm.addClass("fade-up");

    setTimeout(() => {
        $("#verifyForm").addClass("d-none").removeClass("fade-up");
        $("#forgotForm").removeClass("d-none").addClass("fade-down");
        verifyForm[0].reset();
    }, 400);
});


// Dinamičko generisanje OTP inputa 
function generateOtpInputs(count) {
    let container = $("#otpInputs");
    container.empty();

    // Uklanjamo fiksnu max-width i dodajemo responsivne klase:
    container
        // d-flex justify-content-center su već u HTML-u
        .removeClass("flex-wrap gap-2") // Uklanjamo stare klase ako postoje
        .addClass("gap-2"); // Dodajemo gap

    // Postavljamo responsivni raspored:
    // Na SM i većim ekranima, inputs će biti u jednom redu.
    // Na ekranima manjim od SM (npr. XS), koristićemo flex-wrap da se prelome.
    container.addClass("flex-wrap flex-sm-nowrap"); 

    // Generišemo inpute
    for (let i = 0; i < count; i++) 
        container.append(`
            <input type="text" maxlength="1"
                class="otp-input form-control text-center fw-bold"
                style="width: 7.5vh; height: 8vh; font-size: 1.3rem;">
        `);
    

    // Dodatna CSS klasa za prilagođavanje širine inputa za dva reda po tri
    if (count === 6) 
        // Na ekranima manjim od SM (< 576px), setujemo širinu koja prisiljava prelamanje u 2 reda po 3
        $(".otp-input").css("max-width", "30%");
    


    // Logika automatskog prelaska i povratka (ostaje ista i radi dobro)
    // ... (ostatak koda za on('input') i on('keydown') ostaje nepromenjen) ...

    let inputs = $(".otp-input");

    inputs.on("input", function () {
        if ($(this).val().length === 1) {
            $(this).next(".otp-input").focus();
        }
    });

    inputs.on("keydown", function (e) {
        if (e.key === "Backspace" && $(this).val() === "") {
            $(this).prev(".otp-input").focus();
        }

        if (e.key === "ArrowLeft") {
            $(this).prev(".otp-input").focus();
        } else if (e.key === "ArrowRight") {
            $(this).next(".otp-input").focus();
        }
    });
}

//promena adminovih licnih podataka
$(document).on("click", "#updateAdminDataButton", async function(){
    let name=$("#adminsName").val();
    let surname=$("#adminsSurname").val();
    let email=$("#adminsEmail").val();
    let usrName=$("#adminsUsername").val();
    let telephone=$("#adminsTelephone").val();

    let regExNameSurname = /^[A-ZŽČĐŠĆ][a-zA-ZŽŠĆČĐžšćčđ]{2,}$/;
    let regExMail = /^[a-z0-9.]{4,}@[a-z0-9.-]+\.[a-z]{2,}$/;
    let regExUsrName=/^[A-ZŽČĐŠĆa-zžšćčđ0-9@_.!#?$%^&*()-=+]{3,}$/;
    let regExPhone=/^\+[0-9]{8,12}$/;

    let errorBlock=$("#updateAdminsDataErrors");

    let lang=localStorage.getItem("lang") || "srb";

    //OBAVEZNO pokusati proslediti jezik, tj. data kroz parametar, fetch-ujemo
    //ga po ucitavanju stranice, da ne bi imali dodatnih HTTP zahteva
    //takodje i za sekciju iznad(promena sifre admina)
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["updateAdminsDataErrors"];
    let errors=[];
    
    if(!regExNameSurname.test(name))
        errors.push(errorsArray[0].error);
    if(!regExNameSurname.test(surname))
        errors.push(errorsArray[1].error);
    if(!regExMail.test(email))
        errors.push(errorsArray[2].error);
    if(!regExUsrName.test(usrName))
        errors.push(errorsArray[3].error);
    if(!regExPhone.test(telephone))
        errors.push(errorsArray[4].error);

    let HTML=`<ul class="list-unstyled" id="changeAdminsDataUl">`;
    for(let e of errors)
        HTML+=`<li>${e}</li>`;
    HTML+=`</ul>`;

    let objToSend={
        name:name,
        surname:surname,
        phone:telephone,
        inputedEmail:email,
        username:usrName,
    };

    if(errors.length > 0)
        errorBlock
        .stop(true, true)
        .removeClass("d-none text-success")
        .addClass("text-danger")
        .hide() 
        .html(HTML)
        .fadeIn(400); 
    

    let backEndErrors=$("#changeAdminsDataUl");
    let html="";
    if(errors.length == 0)
        ajaxCallBack("models/check-admins-data.php", "post", "json", objToSend, undefined, undefined, function(response){
            html=`<ul class="list-unstyled">`;
            if(response=="Same data")
                html+=`<li>${errorsArray[7].message}</li>`;
            if(response=="Successfully")
                html+=`<li>${errorsArray[8].message}</li>`;

            html+=`</ul>`;

            backEndErrors.append(html);
            errorBlock
            .stop(true, true)
            .removeClass("d-none text-danger")
            .addClass("text-success")
            .hide()
            .html(html)
            .fadeIn(600, function() {
                    setTimeout(function() {
                        errorBlock.fadeOut(600, function() {
                            $(this).removeClass("text-success"); 
                        });
                }, 2000);
            });
        }, function(xhr){
            let errorsBack=JSON.parse(xhr.responseText);
            
            if(Array.isArray(errorsBack) && errorsBack.length!=0){
                html+=`<ul class="list-unstyled">`
                for(let e of errorsBack){
                    if(e=="Username exists")
                        html+=`<li>${errorsArray[6].error}</li>`;
                    if(e=="Email exists")
                        html+=`<li>${errorsArray[5].error}</li>`;
                }
                html+="</ul>";
            }
            backEndErrors.append(html);
            errorBlock
            .stop(true, true)
            .removeClass("d-none text-success")
            .addClass("text-danger")
            .hide()
            .html(html)
            .fadeIn(400);
        });
});

var allInvoices = [];
var activeFilters = {
    sortInvNum: "invNumAsc",
    sortInvSum: null,
    status: null,
    type:null
};

//?nocache=${Date.now()}
async function loadLanguage(lang){
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();

    let params = new URLSearchParams(window.location.search);
    let page=params.get("page");

    for(let key in data){
        let element=$(`#${key}`);
        if(element==undefined || element==null)
            element=$(`.${key}`);
        element.empty();

        let HTML="";
        if(Array.isArray(data[key]) && key=="navMenuAdminPanel"){
            for(let navItem of data[key])
                HTML+=`<li class="nav-item">
                    <a class="link-light nav-link fw-bold" href="${navItem.path}">${navItem.title}</a>
                   </li>`;
            
                HTML+=`<div class="dropdown" id="adminPanelSettingDdl"></div>`

            element.append(HTML);
        }else if(key=="icon"){
            HTML+=`${data[key]["html"]}`;
            element.append(HTML);
        }else if(key=="adminPanelSettingDdl"){
            HTML+=`<a class="nav-link dropdown-toggle d-flex align-items-center link-light" href="#" role="button" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                        <i class="fa fa-cog fs-5 text-white" aria-hidden="true"></i>
                   </a>
                   <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">`;
            
            let counter=1;
            let titleAccSetPage="";
            for(let item of data[key]){
                counter++;
                HTML+=`
                <li><a class="${item.linkClass}" href="${item.href}">${item.title}&nbsp;&nbsp;<i class="${item.iconClass}" aria-hidden="true"></i>
                    </a></li>
                `;

                if(data[key][0]==item)
                    titleAccSetPage+=`${item.title}`;
                    
                if(counter%2==0)
                    HTML+=`<li><hr class="dropdown-divider"></li>`;
            }
            HTML+=`</ul>`;
            
            $("#accSettingsTitle").html(titleAccSetPage);
            element.append(HTML);
        }else if(key=="invoicesHomePage" && page=="home"){
            HTML += `<div class="row g-3">`;
            for(let item of data[key]){
                if(item.header != undefined)
                    HTML += `<h2 class="text-center">${item.header}</h2>`;
                
                if(item.filterSortDdlLabel != undefined){
                    HTML += `<div class="col-12 col-sm-6 col-md-3">
                        <label for="${item.filterSortDdlLabel.id}">
                            ${item.filterSortDdlLabel.title}</label>
                        <select id="${item.filterSortDdlLabel.id}" class="form-select mt-1">`;

                    for(let o of item.filterSortDdlLabel.options)
                        HTML += `<option value="${o.value}" ${o.selected ? o.selected : ""}>${o.option}</option>`;
                    
                    HTML += `</select></div>`;
                }
            }

            HTML += `</div>`;
            
            HTML+=`<div class="table-responsive my-5 mx-auto">
            <table id="tableInvoices" class="table table-bordered table-hover text-center align-middle">
            </table></div>`;

            element.append(HTML);
            
        }else if(key=="tableInvoices" && page=="home"){
            writeInvoices(element, lang, data[key]);
            
        }else if(key=="insertUpdateInvoicePersonForm" && page=="insertUpdateInvoicePerson"){
            let role = params.get("role");
            let id = params.get("id");
            let type=params.get("type");
            let lang=localStorage.getItem("lang") || "srb";

            if(id==undefined)id=null;

            let objToSend={
                invID:id,
                lang:lang
            };

            writeFormInsertUpdateInvoice(element, role, data[key], id);

            let ddlArraySrb=["Izaberite","Na čekanju", "Plaćeno", "Otkazano"];
            let ddlArrayEng=["Select", "Pending", "Paid", "Cancelled"];

            let htmlDdl="";
            for(let i=0;i<ddlArrayEng.length;i++)
                htmlDdl+=`<option value="${i}">${lang=="srb"?ddlArraySrb[i]:ddlArrayEng[i]}</option>`;
            
            $("#invoiceStatus").append(htmlDdl);

            ajaxCallBack("models/get-inv-num.php", "post", "json", objToSend, undefined, undefined, function(response){
                if(typeof(response)!='object'){
                    $("#invoiceNum").val(response);
                    $("#insertInvoiceButton").attr("data-client-id", "");
                }else{
                    $("#invoiceNum").val(response.invoice[0].inv_number);
                    $("#clientName").val(response.invoice[0].name);
                    $("#clientSurname").val(response.invoice[0].surname);
                    $("#clientsStreet").val(response.invoice[0].street);
                    $("#clientsHouseNum").val(response.invoice[0].house_number);
                    $("#clientsNeighborhood").val(response.invoice[0].neighborhood);
                    $("#clientsMunicipality").val(response.invoice[0].municipality);

                    if(response.invoice[0].status=="pending")
                        $("#invoiceStatus").val("1");
                    else if(response.invoice[0].status=="paid")
                        $("#invoiceStatus").val("2");
                    else if(response.invoice[0].status=="cancelled")
                        $("#invoiceStatus").val("3");

                    if(response.invoice[0].note!=null)
                        $("#invoiceNote").val(response.invoice[0].note);

                    if(response.invoice[0].materialPrice!=null){
                       $("#materialPrice").val(parseFloat(response.invoice[0].materialPrice).toFixed(0));
                        
                        $("#hasMaterial").prop("checked", true);

                        // fade-in
                        $("#materialName").closest("div").hide().removeClass("d-none").fadeIn(400);
                        $("#materialPrice").closest("div").hide().removeClass("d-none").fadeIn(400);

                        // enable
                        $("#materialName").prop("disabled", true);
                        $("#materialPrice").prop("disabled", false);
                        $("#materialPrice").prop("min", 0);

                        
                        $("#materialName").val(lang == "srb" ? "Materijal" : "Material");
                    }
                    
                    if(response.invoice[0].deduction!=null)
                        $("#invoiceDeduction").val(response.invoice[0].deduction);

                    writeExistingRows(response.items);

                    $("#updateInvoiceButton").attr("data-client-id", response.invoice[0].customer_id);
                }
            }, function(xhr){
                console.log(xhr.responseText);
            });

        }else if(key=="insertUpdateInvoiceCompanyForm" && page=="insertUpdateInvoiceCompany"){
            let role = params.get("role");
            let id = params.get("id");
            let lang=localStorage.getItem("lang") || "srb";

            if(id==undefined)id=null;

            let objToSend={
                invID:id,
                lang:lang
            };

            writeFormInsertUpdateInvoice(element, role, data[key], id);

            let ddlArraySrb=["Izaberite","Na čekanju", "Plaćeno", "Otkazano"];
            let ddlArrayEng=["Select", "Pending", "Paid", "Cancelled"];

            let htmlDdl="";
            for(let i=0;i<ddlArrayEng.length;i++)
                htmlDdl+=`<option value="${i}">${lang=="srb"?ddlArraySrb[i]:ddlArrayEng[i]}</option>`;
            
            $("#invoiceStatus").append(htmlDdl);

            ajaxCallBack("models/get-inv-num.php", "post", "json", objToSend, undefined, undefined, function(response){
                if(typeof(response)!='object'){
                    $("#invoiceNum").val(response);
                    $("#insertInvoiceButton").attr("data-client-id", "");
                }else{
                    $("#invoiceNum").val(response.invoice[0].inv_number);
                    $("#companyName").val(response.invoice[0].company_name);
                    $("#companyTin").val(response.invoice[0].tin);
                    $("#companyRegNum").val(response.invoice[0].regNum);
                    $("#clientsStreet").val(response.invoice[0].street);
                    $("#clientsHouseNum").val(response.invoice[0].house_number);
                    $("#clientsNeighborhood").val(response.invoice[0].neighborhood);
                    $("#clientsMunicipality").val(response.invoice[0].municipality);

                    if(response.invoice[0].status=="pending")
                        $("#invoiceStatus").val("1");
                    else if(response.invoice[0].status=="paid")
                        $("#invoiceStatus").val("2");
                    else if(response.invoice[0].status=="cancelled")
                        $("#invoiceStatus").val("3");

                    if(response.invoice[0].note!=null)
                        $("#invoiceNote").val(response.invoice[0].note);

                    if(response.invoice[0].materialPrice!=null){
                       $("#materialPrice").val(parseFloat(response.invoice[0].materialPrice).toFixed(0));
                        
                        $("#hasMaterial").prop("checked", true);

                        // fade-in
                        $("#materialName").closest("div").hide().removeClass("d-none").fadeIn(400);
                        $("#materialPrice").closest("div").hide().removeClass("d-none").fadeIn(400);

                        // enable
                        $("#materialName").prop("disabled", true);
                        $("#materialPrice").prop("disabled", false);
                        $("#materialPrice").prop("min", 0);

                        
                        $("#materialName").val(lang == "srb" ? "Materijal" : "Material");
                    }
                    
                    if(response.invoice[0].deduction!=null)
                        $("#invoiceDeduction").val(response.invoice[0].deduction);

                    writeExistingRows(response.items);

                    $("#updateInvoiceButton").attr("data-client-id", response.invoice[0].customer_id);
                }
            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="changeAdminPassForm" && page=="accSettings"){
            for(let item of data[key]){
                if(item.label)
                    HTML+=`<div class="${item.divClass}">
                                <label for="" class="">${item.label}</label>
                                <input type="${item.inputType}" id="${item.id}" name="${item.name}" class="${item.inputClass}">
                           </div>`;
                else
                    HTML+=`<div class="${item.divClass}">
                                <input type="${item.inputType}" value="${item.value}" class="${item.inputClass}" id="${item.id}" name="${item.name}">
                           </div>`;
            }
            element.append(HTML);
        }else if(key=="updateAdminsData" && page=="accSettings"){
            let counter = 0;
            for (let item of data[key]) {
                if(!item.buttonTitle){
                    let disabled = item.disabled == true ? 'disabled' : '';
                    
                    if (counter % 2 == 0)
                        HTML += `<div class="row my-2">`; 

                    HTML += `<div class="col-12 col-md-6 mb-3"> 
                                <label for="${item.name}" class="form-label">${item.label}</label>
                                <input type="${item.type}" class="form-control myBlueColor fw-bold" id="${item.id}" name="${item.name}" ${disabled}>
                            </div>`;


                    if (counter % 2 == 1)
                        HTML += "</div>";  

                    counter++;
                }else
                    HTML+=`<div class="form-group col-12 col-sm-6 col-lg-3 mx-auto mt-4 w-100 text-center">
                            <input type="button" class="btn text-white w-100" value="${item.buttonTitle}" id="${item.buttonID}"/>
                           </div>`;
            }

            
            element.append(HTML);

            ajaxCallBack("models/get-admins-data.php", "get", "json", null, undefined, undefined, function(response){
                let dateObj=new Date(response.createdAt);
                /*biblioteka moment ukljucena u footer-u*/
                let formattedDate = moment(dateObj).format('DD-MM-YYYY');

                $("#adminsName").val(response.name);
                $("#adminsSurname").val(response.surname);
                $("#adminsEmail").val(response.email);
                $("#adminsUsername").val(response.username);
                $("#adminsTelephone").val(response.telephone);
                $("#adminCreatedAt").val(formattedDate);
            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="tableServiceCategories" && page=="services"){
            let counter=1;
            HTML=`<thead class="tableHeader"><tr>`;
            for(let item of data[key])
                HTML+=`<th>${item.title}</th>`;

            HTML+=`</tr></thead><tbody>`

            ajaxCallBack("models/get-service-categories.php", "get", "json", null, undefined, undefined, function(response){
                if(response==null)
                    HTML+=`<tr><td class="fst-italic bg-light" colspan="3">${data["noItemsMessage"]}</td></tr>`;
                else
                    for(let res of response){ 
                            HTML+=`<tr><td>${counter++}</td>`;
                            HTML += `<td>${res["name_" + lang]}</td>`;
                            HTML+=`<td>
                                        <div class="d-flex flex-column flex-sm-row justify-content-around">
                                            <a href="#tableServiceCategories" data-id="${res.id}" data-role="update" class="link-dark mb-1 my-sm-0 editDeleteCategory"><i class="fa fa-pencil fa-lg" aria-hidden="true"></i></a>
                                            <a href="#tableServiceCategories" data-id="${res.id}" data-role="delete" class="link-dark mt-1 my-sm-0 editDeleteCategory"><i class="fa fa-trash fa-lg" aria-hidden="true"></i></a>
                                        </div>
                                    </td></tr>`;
                    }
                HTML+=`<tr><td class="blueBackground text-white" colspan="3">
                            <a href="home.php?page=insertUpdateServiceCategory&role=insert" class="link-light"><i class="fa fa-plus fa-lg my-3" aria-hidden="true"></i></a>
                        </td></tr></tr></tbody>`;

                element.append(HTML);
            }, function(xhr){
                console.log(xhr);
                //console.log("Nema");
            });

        }else if(key=="tableServices" && page=="services"){
            let counter=1;
            HTML=`<thead class="tableHeader"><tr>`;
            for(let item of data[key])
                HTML+=`<th class="${item.itemClass}">${item.title}</th>`;

            HTML+=`</tr></thead><tbody>`

            ajaxCallBack("models/get-services.php", "get", "json", null, undefined, undefined, function(response){
                HTML+=``;
                if(response==null)
                    HTML+=`<tr><td class="fst-italic bg-light" colspan="5">${data["noItemsMessage"]}</td></tr>`;
                else{
                    for(let res of response){
                        if(response==null)
                            HTML+=`<tr><td class="fst-italic bg-light" colspan="5">${data["noItemsMessage"]}</td></tr>`;
                    
                        HTML+=`<tr><td class="d-none d-sm-table-cell">${counter++}</td>
                                <td class="d-none d-sm-table-cell">${res["category_name_"+lang]}</td>
                                <td>${res["service_name_"+lang]}</td>`;
                        if(res.note_srb==null && res.note_eng==null)
                            HTML+=`<td class="d-none d-sm-table-cell">/</td>`;
                        else HTML+=`<td class="d-none d-sm-table-cell">${res["note_"+lang]}</td>`;
                        if(res.new_price!=null || res.new_price!=undefined)
                            HTML+=`<td class=""><span class="text-decoration-line-through text-danger">${res.price}</span><br><span class="myBlueColor fw-bold">${res.new_price}</span></td>`;
                        else HTML+=`<td class="myBlueColor fw-bold">${res.price}</td>`;
                        HTML+=`<td>
                                        <div class="d-flex flex-column flex-sm-row justify-content-around">
                                            <a href="#tableServices" data-role="update" data-id="${res.service_id}" class="link-dark mb-1 my-sm-0 editDeleteService"><i class="fa fa-pencil fa-lg mx-1" aria-hidden="true"></i></a>
                                            <a href="#tableServices" data-role="delete" data-id="${res.service_id}" class="link-dark mt-1 my-sm-0 editDeleteService"><i class="fa fa-trash fa-lg mx-1" aria-hidden="true"></i></a>
                                        </div>
                                    </td></tr>`;
                }
                }
                HTML+=`<tr><td colspan="6" class="blueBackground text-white">
                            <a href="home.php?page=insertUpdateService&role=insert" class="link-light"><i class="fa fa-plus fa-lg my-3" aria-hidden="true"></i></a>
                        </td></tr></tr></tbody>`;

                element.append(HTML);
            }, function(xhr){
                console.log(xhr);
            });
            
        }else if(key=="insertUpdateServiceCategoryForm" && page=="insertUpdateServiceCategory"){
            let role = params.get("role");
            let id = params.get("id");

            let objToSend = {
                catID: id
            };

            
            if(role=="update" && page=="insertUpdateServiceCategory")
                ajaxCallBack("models/get-category-by-id.php", "post", "json", objToSend, undefined, undefined, function(response){
                    let d = response; 
                    
                    writeTableServiceCategory(element, role, data[key]);
                    $("#catNameSer").val(d.name);
                    $("#catNameEng").val(d.name_eng);
                    
                }, function(xhr){
                    console.log(xhr);
                });
            else writeTableServiceCategory(element, role, data[key]);

        }else if(key=="insertUpdateServiceForm" && page=="insertUpdateService"){
            let role = params.get("role");
            var serviceId = params.get("id");

            let objToSend={
                serviceID:serviceId
            };


            if(role=="update" && page=="insertUpdateService"){
                ajaxCallBack("models/get-service-by-id.php", "post", "json", objToSend, undefined, undefined, function(response){
                    writeFormInsertUpdateService(element, role, response, data[key], lang);
                }, function(xhr){
                    console.log(xhr);
                });
            }
            else if(role=="insert" && page=="insertUpdateService")
                writeFormInsertUpdateService(element, role, null, data[key], lang);
            
        }else if(key=="companyData" && page=="company"){
            let counter=1;
            for(let item of data[key]){
                if(item.header!=undefined)
                    HTML+=`<div class="row"><h4 class="text-center mb-4 fw-bold">${item.header}</h4></div>`;
                else if(item.label){
                    if(counter==1)
                        HTML+=`<div class="row">`;
                    counter--;

                    HTML+=`<div class="${item.divClass}">
                                <div class="form-group">
                                <label for="" class="form-label fst-italic">${item.label}</label>
                                <input type="${item.inputType}" class="${item.inputClass}" id="${item.inputID}" ${item.disabled? item.disabled:""}>
                                </div></div>`;
                }else if(item.updateButtonTitle)
                    HTML+=`<div class="w-100 mt-3 p-2 text-center d-none" id="logoDiv"></div><div class="col-12 col-md-6 col-lg-3 mx-auto mt-4"><input type="button" class="btn text-white blueBackground w-100" value="${item.updateButtonTitle}" id="${item.inputID}"/></div>`;
                
            }

            HTML+=`<div id="errorsUpdateCompanyData" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none"></div></div>`;

            element.append(HTML);

            //uspesan dinamicki ispis forme, sad upis postojecih podataka

            ajaxCallBack("models/get-company-data.php", "get", "json", null, undefined, undefined, function(response){
                $("#companyName").val(response.company_name);
                $("#companyOwner").val(response.owner);
                $("#companyTin").val(response.tin);
                $("#companyRegNum").val(response.reg_number);
                $("#companyEmail").val(response.email);
                $("#companyPhone").val(response.telephone);

                let formattedDate=response.established_at+"T00:00";

                $("#companyEstablishDate").val(formattedDate);

                let htmlLogo=`<img src="${response.image_path}" alt="${response.image_alt}" class="img-fluid w-25" id="logoPhoto" />`;

                $("#logoDiv")
                .removeClass("d-none")
                .html(htmlLogo)

            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="editCompanyWorkingHour" && page=="company"){
            
            for(let item of data[key]){
                if(item.header!=undefined)
                    HTML+=`<h4 class="fw-bold text-center mb-4">${item.header}</h4>`;
                if(item.min!=undefined)
                    HTML+=`<div class="row align-items-center py-3 myBorderBottom">
                            <div class="col-12 col-sm-4 mb-2 mb-sm-0">
                                <input type="text" class="form-control myBlueColor fw-bold" disabled id="${item.idName}">
                            </div>
                            <div class="col-12 col-sm-4 mb-2 mb-sm-0">
                                <input type="number" id="${item.idMin}" class="form-control myBlueColor fw-bold" min="${item.min}" max="24">
                            </div>
                            <div class="col-12 col-sm-4">
                                <input type="number" id="${item.idMax}" class="form-control myBlueColor fw-bold" min="0" max="24">
                            </div></div>`;
            }
            let note1 = data[key].find(obj => obj.hasOwnProperty('noteMetric'));
            let note2 = data[key].find(obj => obj.hasOwnProperty('noteFreeDay'));
            HTML+=`<div class="text-center fst-italic mt-3">
                <ul class="list-unstyled text-decoration-underline">
                <li>* ${note1["noteMetric"]}</li>
                <li>* ${note2["noteFreeDay"]}</li></ul></div>`;

            let btnTitle = data[key].find(obj => obj.hasOwnProperty('buttonTitle'));

            HTML+=`<div class="col-12 col-md-6 col-lg-3 mx-auto mt-4"><input type="button" class="btn text-white blueBackground w-100" value="${btnTitle["buttonTitle"]}" id="${btnTitle["id"]}"/></div>`;
            HTML+=`<div id="errorsUpdateWorkingHour" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none"></div>`;

            element.append(HTML);
            

            //dinamicki ispis u polja
            ajaxCallBack("models/get-working-hours.php", "get", "json", null, undefined, undefined, function(response){
                let arrayOfIds=["nMonFri", "nSat", "nSun"];
                let arrayOfMinIds=["monFriMin", "satMin", "sunMin"];
                let arrayOfMaxIds=["monFriMax", "satMax", "sunMax"];
                let arrayOfDayNames=["Pon-Pet", "Sub", "Ned"];
                for(let i=0;i<response.length;i++){
                    $(`#${arrayOfIds[i]}`).val(lang=="srb"? arrayOfDayNames[i]:response[i].days);
                    $(`#${arrayOfMinIds[i]}`).val(response[i].open_time.substring(0,2));
                    $(`#${arrayOfMaxIds[i]}`).val(response[i].close_time.substring(0,2));
                }
            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="tableFAQ" && page=="faq"){
            let counter=1;
            ajaxCallBack("models/get-faq.php", "get", "json", null, undefined, undefined, function(response){
                HTML=`<thead class="tableHeader"><tr>`;
                for(let item of data[key])
                    HTML+=`<th class="${item.itemClass?item.itemClass:""}">${item.titleHeader}</th>`;

                HTML+=`</tr></thead><tbody>`;

                for(let r of response){
                    let a = r["answer_"+lang] || "";

                    let limit = 70; 

                    if(a.length > limit){
                        let spaceIndex = a.indexOf(" ", limit);
                        if(spaceIndex != -1) limit = spaceIndex;

                        let visiblePart = a.substr(0, limit);
                        let hiddenPart  = a.substr(limit).trim(); 

                        HTML+=`<tr>
                            <td class="d-none d-sm-table-cell">${counter++}</td>
                            <td>${r["question_"+lang]}</td>
                            <td>
                                ${visiblePart}
                                <span class="more-text">${hiddenPart}</span>
                                <a href="#" class="read-more link-offset-2">${lang=="srb"?"Pročitaj više":"Read more"}</a>
                            </td>
                            <td>
                                <div class="d-flex flex-column justify-content-around">
                                    <a href="#tableFAQ" data-role="update" data-id="${r.id}" class="link-dark pb-2 editDeleteFAQ"><i class="fa fa-pencil fa-lg mx-1" aria-hidden="true"></i></a>
                                    <a href="#tableFAQ" data-role="delete" data-id="${r.id}" class="link-dark pt-2 editDeleteFAQ"><i class="fa fa-trash fa-lg mx-1" aria-hidden="true"></i></a>
                                </div>
                            </td>
                            </tr>`;
                        }else{
                            HTML+=`<tr>
                                <td class="d-none d-sm-table-cell">${counter++}</td>
                                <td>${r["question_"+lang]}</td>
                                <td>${a}</td>
                                <td>
                                    <div class="d-flex flex-column justify-content-around">
                                        <a href="#tableFAQ" data-role="update" data-id="${r.id}" class="link-dark pb-2 editDeleteFAQ"><i class="fa fa-pencil fa-lg mx-1" aria-hidden="true"></i></a>
                                        <a href="#tableFAQ" data-role="delete" data-id="${r.id}" class="link-dark pt-2 editDeleteFAQ"><i class="fa fa-trash fa-lg mx-1" aria-hidden="true"></i></a>
                                    </div>
                                </td>
                            </tr>`;
                        }
                    }
                HTML+=`<tr><td colspan="4" class="blueBackground text-white">
                            <a href="home.php?page=insertUpdateFaq&role=insert" class="link-light"><i class="fa fa-plus fa-lg my-3" aria-hidden="true"></i></a>
                        </td></tr></tr></tbody>`;

                element.append(HTML);
            }, function(xhr){
                console.log(xhr.responseText);
            });
        }else if(key=="insertUpdateFaqForm" && page=="insertUpdateFaq"){
            let role = params.get("role");
            var faqID = params.get("id");

            let objToSend={
                faqID:faqID
            };


            if(role=="update"){
                ajaxCallBack("models/get-faq-by-id.php", "post", "json", objToSend, undefined, undefined, function(response){
                    let d=response;

                    writeFormInsertUpdateFaq(element, role, data[key], faqID);

                    $("#txtArea1").val(d.question_srb);
                    $("#txtArea2").val(d.question_eng);
                    $("#txtArea3").val(d.answer_srb);
                    $("#txtArea4").val(d.answer_eng);
                }, function(xhr){
                    console.log(xhr.responseText);
                });
            }else if(role=="insert"){
                writeFormInsertUpdateFaq(element, role, data[key], null);
            }
            
        }else{
            element.append(data[key]);
            /*za jednostavnije slucajeve, ne objekte nizove itd...
            znaci da id==key*/
        }
            
    }
}

//klik na insert/update dugme za kategorije usluga
$(document).on("click", "#updateButton, #insertButton", async function(){
    let categoryID=$("#insertUpdateServiceCategoryForm").attr('data-catID');
    let serbianName=$("#catNameSer").val();
    let englishName=$("#catNameEng").val();
    //PROVERITI JOS JEDNOM PAZLJIVO
    let regExCatNameSr = /^(?=.{4,}$)[A-ZŠĐČĆŽ][a-zšđčćžA-Z0-9]*(?:\s[A-ZŠĐČĆŽa-zšđčćž0-9]+)*$/;
    let regExCatNameEn = /^(?=.{4,}$)[A-Z][a-zA-Z0-9]*(?:\s[a-zA-Z0-9]+)*$/;

    //  /^(?=.{4,}$)[A-ZŠĐČĆŽ][a-zšđčćžA-Z0-9]*(?:\s[A-ZŠĐČĆŽa-zšđčćž0-9]+)*$/
    //  /^(?=.{4,}$)[A-Z][a-zA-Z0-9]*(?:\s[a-zA-Z0-9]+)*$/

    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    
    let errors=data["errorsServiceCatName"];//pokusati za insert isto samo bez greske za data didn't changed

    let errorFrontObj = errors.find(obj => obj.hasOwnProperty('errorFront'));

    let role=$("#updateButton").attr('id');
    if(role==null || role==undefined)
        role=$("#insertButton").attr('id');

    let objToSend={
        catID:categoryID,
        nameSrb:serbianName,
        nameEng:englishName,
        role:role
    }

    if(!regExCatNameSr.test(serbianName) || !regExCatNameEn.test(englishName)){
        $("#errorsInsertChangeCategory")
        .stop(true, true)
        .removeClass("d-none text-success")
        .addClass("text-danger")
        .hide()
        .html(errorFrontObj["errorFront"])
        .fadeIn(600);  

    }else if(role=="updateButton"){
        $("#errorsInsertChangeCategory").empty();

        ajaxCallBack("models/insert-update-category-name.php", "post", "json", objToSend, undefined, undefined, function(response){
            if(response=="Data didn't changed"){
                let errorNotChanged = errors.find(obj => obj.hasOwnProperty('messageNotChanged'));
                $("#errorsInsertChangeCategory")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide()
                .html(errorNotChanged["messageNotChanged"])
                .fadeIn(600);
            }else{
                let successMessage=errors.find(obj => obj.hasOwnProperty('messageSuccess'));
                $("#errorsInsertChangeCategory")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide()
                .html(successMessage["messageSuccess"])
                .fadeIn(600, function() {
                    setTimeout(function() {
                        $("#errorsInsertChangeCategory").fadeOut(600, function() {
                            $(this).removeClass("text-success"); 
                        });
                    }, 2000);
                });
            }
        }, function(xhr){
                let errorExists = errors.find(obj => obj.hasOwnProperty('errorExist'));
                $("#errorsInsertChangeCategory")
                .stop(true, true)
                .removeClass("d-none text-success")
                .addClass("text-danger")
                .hide()
                .html(errorExists["errorExist"])
                .fadeIn(600);
        });
    }else if(role=="insertButton"){

        ajaxCallBack("models/insert-update-category-name.php", "post", "json", objToSend, undefined, undefined, function(response){
            let serviceCategoryForm=$("#insertUpdateServiceCategoryForm");
            let successMessage=errors.find(obj => obj.hasOwnProperty('messageSuccess'));
                $("#errorsInsertChangeCategory")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide()
                .html(successMessage["messageSuccess"])
                .fadeIn(600, function() {
                    setTimeout(function() {
                        $("#errorsInsertChangeCategory").fadeOut(600, function() {
                            $(this).removeClass("text-success"); 
                        });
                    }, 2000);
                });
                serviceCategoryForm[0].reset();
        }, function(xhr){
            let errorExists = errors.find(obj => obj.hasOwnProperty('errorExist'));
                $("#errorsInsertChangeCategory")
                .stop(true, true)
                .removeClass("d-none text-success")
                .addClass("text-danger")
                .hide()
                .html(errorExists["errorExist"])
                .fadeIn(600);
        })
    }

});

//click na insert/update dugme za usluge
$(document).on("click", "#updateButtonService, #insertButtonService", async function(){
    let serviceID=$("#insertUpdateServiceForm").attr('data-id');
    let nameSrb=$("#nameServiceSerbian").val();
    let nameEng=$("#nameServiceEnglish").val();
    let category=$("#ddlCategoryService").val();
    let price=$("#price").val();
    let discountPrice=$("#newPrice").val();
    let noteSrb=$("#noteSrb").val();
    let noteEng=$("#noteEng").val();

    let regExNameSr = /^(?=.{4,}$)[A-ZŠĐČĆŽ][a-zšđčćžA-Z0-9]*(?:\s[A-ZŠĐČĆŽa-zšđčćž0-9]+)*$/;
    let regExNameEn = /^(?=.{4,}$)[A-Z][a-zA-Z0-9]*(?:\s[a-zA-Z0-9]+)*$/;
    /*let regExNoteSer =/^(?=.{5,}$)[A-ZŠĐČĆŽ][\s\S]*$/; 
    let regExNoteEng=/^(?=.{5,}$)[A-Z][\s\S]*$/;*/
    
    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();

    let errors=data["errorsInsertUpdateService"];

    let role=$("#updateButtonService").attr('id');
    if(role==null || role==undefined)
        role=$("#insertButtonService").attr('id');

    let errorNameObj = errors.find(obj => obj.hasOwnProperty('errorName'));
    let errorCategoryObj = errors.find(obj => obj.hasOwnProperty('errorCategory'));
    let errorNoteObj=errors.find(obj => obj.hasOwnProperty('errorNote'));
    //let errorNoteFormInput=errors.find(obj => obj.hasOwnProperty('errorNoteInput'));
    let errorPriceObj = errors.find(obj => obj.hasOwnProperty('errorPrice'));
    let discountPriceObj=errors.find(obj => obj.hasOwnProperty('errorDiscountPrice'));

    let errorsFront=[];

    if(!regExNameSr.test(nameSrb) || !regExNameEn.test(nameEng))
        errorsFront.push(errorNameObj["errorName"]);  
    if(category=="0")
        errorsFront.push(errorCategoryObj["errorCategory"]);
    if((noteSrb!="" && noteEng=="") || (noteSrb=="" && noteEng!=""))
        errorsFront.push(errorNoteObj["errorNote"]);
    /*else{
        if(!regExNoteSer.test(noteSrb) || !regExNoteEng.test(noteEng))
            errors.push(errorNoteFormInput["errorNoteFormInput"]);
    }*/
    if(price<1)
        errorsFront.push(errorPriceObj["errorPrice"]);
    if(discountPrice>=price)
        errorsFront.push(discountPriceObj["errorDiscountPrice"]);


    if(errorsFront.length!=0){
        let errorsFrontHtml=`<ul class="list-unstyled">`;
        for(let e of errorsFront)
            errorsFrontHtml+=`<li class="my-2">${e}</li>`
        errorsFrontHtml+=`</ul>`;
        
        $("#errorsInsertUpdateService")
        .stop(true, true)
        .removeClass("d-none text-success")
        .addClass("text-danger")
        .hide()
        .html(errorsFrontHtml)
        .fadeIn(600);
    }else{
        if(noteSrb=="" && noteEng==""){
            noteSrb=null;
            noteEng=null;
        }

        let objToSend={
            nameSerbian:nameSrb,
            nameEnglish:nameEng,
            categoryID:category,
            noteSrb:noteSrb,
            noteEng:noteEng,
            price:price,
            discountPrice:discountPrice,
            role:role,
            serviceID:serviceID
        };
        ajaxCallBack("models/insert-update-service.php", "post", "json", objToSend, undefined, undefined, function(response){
            let insertUpdateService=$("#insertUpdateServiceForm");
            let messageNotChangedObj=errors.find(obj => obj.hasOwnProperty('messageNotChanged'));
            if(response=="Data didn't changed"){
            $("#errorsInsertUpdateService")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide()
                .html(messageNotChangedObj["messageNotChanged"])
                .fadeIn(600);
            }
            let messageSuccessObj=errors.find(obj => obj.hasOwnProperty('messageSuccess'));
            if(response=="Successfully"){
                $("#errorsInsertUpdateService")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide()
                .html(messageSuccessObj["messageSuccess"])
                .fadeIn(600, function() {
                    setTimeout(function() {
                        $("#errorsInsertUpdateService").fadeOut(600, function() {
                            $(this).removeClass("text-success"); 
                        });
                    }, 2000);
                });
                if(role=="insertButtonService"){
                    insertUpdateService[0].reset();
                    $("#ddlCategoryService option").removeAttr("selected");
                    $("#ddlCategoryService").val("0").change();
                }
            }
       }, function(xhr){
            let nameExistsObj=errors.find(obj => obj.hasOwnProperty('nameExists'));
            if(xhr.responseText==`"Name exists"`){
                $("#errorsInsertUpdateService")
                .stop(true, true)
                .removeClass("d-none text-success")
                .addClass("text-danger")
                .hide()
                .html(nameExistsObj["nameExists"])
                .fadeIn(600);
            }    
       });
    }

    
});


function ajaxCallBack(url, method, dataType, data, contentType, processData, success, error){
    return $.ajax({//samo da ako se svojstvo zove isto kao parametar
        url,
        method,
        dataType,
        data,
        contentType,
        processData,    
        success,
        error
    });
}

//jos malo pogledati
$(document).on("click", "#changePassSubmit", async function(){
    let oldPass=$("#inputAdminOldPass").val();
    let newPass=$("#inputAdminNewPass").val();
    let repeatNewPass=$("#inputAdminRepeatNewPass").val();

    let currentLanguage=localStorage.getItem('lang')|| "srb";

    let response = await fetch(`./assets/lang/${currentLanguage}.json`);
    let data=await response.json();
    
    let errorList=data["errorMessagesPassChange"];

    $("#errorsAdminChangePass").empty().addClass("d-none");

    let errors=[];
    if(newPass.length<6)
       errors.push(errorList["tooShortNew"]);
    else
        if(newPass!=repeatNewPass)
            errors.push(errorList["incorrectRepeated"]);

    
    if(errors.length==0){
        let objectToSend={
            oldPassword:oldPass,
            newPassword:newPass
        };

        ajaxCallBack("models/change-admin-password.php", "POST", "json", objectToSend, undefined, undefined, function(response){
            $("#errorsAdminChangePass")
                .stop(true, true)
                .html(errorList["success"])
                .removeClass("text-danger d-none")
                .addClass("text-success")
                .fadeIn()
                .delay(2000)
                .fadeOut(800);

            if(response.redirect=="Yes")
                window.location.href="adminLogin.php";

            $("#changeAdminPassForm")[0].reset();
            window.location.reload();
        },function(xhr){
            let error=JSON.parse(xhr.responseText);
            if(error.message=="Error password/token")
                $("#errorsAdminChangePass")
                .stop(true, true)
                .html(errorList["incorrectOld"])
                .removeClass("text-success d-none")
                .addClass("text-danger")
                .fadeIn(); 
                
            if(response.redirect=="Yes")
                window.location.href="adminLogin.php";
        });
    }else{
        $("#errorsAdminChangePass")
            .stop(true, true)
            .html(errors.join("<br>"))
            .removeClass("text-success d-none")
            .addClass("text-danger")
            .fadeIn(); 
    }
        
});


//menjanje ikonice na promenu ekspandirajuceg menija
$(".collapseMenuAdminsData").on("show.bs.collapse hide.bs.collapse", function (e) {
    let icon = $(this).closest(".collapseMenu").find(".toggleIcon");
    if (e.type.indexOf("show") != -1) 
      icon.removeClass("fa-plus").addClass("fa-minus");
    else 
      icon.removeClass("fa-minus").addClass("fa-plus");
});

//klik na insert/update faq
$(document).on("click", "#buttonUpdateFaq, #buttonInsertFaq", async function(){
    let qSer=$("#txtArea1").val();
    let qEng=$("#txtArea2").val();
    let answerSer=$("#txtArea3").val();
    let answerEng=$("#txtArea4").val();

    let role=$(this).attr('id');
    let id=$(this).attr('data-id');

    let errors=[];

    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["insertUpdateFaqErrors"];

    let errorBlock=$("#errorsInsertUpdateFaq");

    let errorInput = errorsArray.find(obj => obj.hasOwnProperty('errorInput'));
    let errorLang = errorsArray.find(obj => obj.hasOwnProperty('errorLang'));
    
    let regExSer =/^(?=.{5,}$)[A-ZŠĐČĆŽ][\s\S]*$/; 
    let regExEng=/^(?=.{5,}$)[A-Z][\s\S]*$/;

    if(!regExSer.test(qSer) || !regExSer.test(answerSer) || !regExEng.test(qEng) || !regExEng.test(answerEng))
        errors.push(errorInput["errorInput"]);
    if(qSer==qEng || answerEng==answerSer)
        errors.push(errorLang["errorLang"]);

    let objToSend={
        txtArea1:qSer,
        txtArea2:qEng,
        txtArea3:answerSer,
        txtArea4:answerEng,
        role:role,
        id:id
    };
    
    if(errors.length!=0){
        let html=`<ul class="list-unstyled">`;
        for(let e of errors)
            html+=`<li>${e}</li>`;
        html+=`</ul>`;

        errorBlock
        .stop(true, true)
        .removeClass("text-success")
        .addClass("text-danger")
        .hide()
        .removeClass("d-none")
        .html(html)
        .fadeIn(600);
    }else{
        ajaxCallBack("models/insert-update-faq.php", "post", "json", objToSend, undefined, undefined, function(response){
            let messageSuccess = errorsArray.find(obj => obj.hasOwnProperty('messageSuccess'));
            if(response=="Successfully")
                errorBlock
                .stop(true, true)
                .removeClass("text-danger")
                .addClass("text-success ")
                .hide()
                .removeClass("d-none")
                .html(messageSuccess["messageSuccess"])
                .fadeIn(600, function() {
                        setTimeout(function() {
                            errorBlock.fadeOut(600, function() {
                                $(this).removeClass("text-success"); 
                            });
                        }, 2000);
                    });
        }, function(xhr){
            let messageNoChange = errorsArray.find(obj => obj.hasOwnProperty('messageNoChange'));
            if(xhr.responseText==`"Data didn't changed"`)
                errorBlock
                .stop(true, true)
                .removeClass("text-danger")
                .addClass("text-success ")
                .hide()
                .removeClass("d-none")
                .html(messageNoChange["messageNoChange"])
                .fadeIn(600);
        });
    } 
});

//modal za kategorije
$(document).on("click", ".editDeleteCategory", function(){
    $("#editCategoryQuestion").addClass("d-none");
    $("#deleteCategoryQuestion").addClass("d-none");
    
    let id=$(this).data("id");
    let role=$(this).data("role");

    if(role=="update")
        $("#editCategoryQuestion").removeClass("d-none");
    else if(role=="delete")
        $("#deleteCategoryQuestion").removeClass("d-none");

    //jedan od attr visak
    $("#confirmCategory").attr("data-role", role);
    $("#selectedIdCategory").val(id);
    $("#selectedIdCategory").attr("data-role", role);
    $("#confirmModalCategory").modal("show");
});

//modal za usluge
$(document).on("click", ".editDeleteService", function(){
    $("#editServiceQuestion").addClass("d-none");
    $("#deleteServiceQuestion").addClass("d-none");
    
    let id=$(this).data("id");
    let role=$(this).data("role");

    if(role=="update")
        $("#editServiceQuestion").removeClass("d-none");
    else if(role=="delete")
        $("#deleteServiceQuestion").removeClass("d-none");

    $("#confirmService").attr("data-role", role);
    $("#selectedIdService").val(id);
    $("#confirmModalServices").modal("show");
});

//cancel modala
$(document).on("click", ".cancelModal", function(){
    let modalElement=$(this).parents().eq(3);
    modalElement.modal('hide');
});

//modal za FAQ
$(document).on("click", ".editDeleteFAQ", function(){
    $("#editFAQQuestion").addClass("d-none");
    $("#deleteFAQQuestion").addClass("d-none");

    let id=$(this).data("id");
    let role=$(this).data("role");

    if(role=="update")
        $("#editFAQQuestion").removeClass("d-none");
    else if(role=="delete")
        $("#deleteFAQQuestion").removeClass("d-none");

    $("#confirmFAQ").attr("data-role", role);
    $("#selectedIdFAQ").val(id);
    $("#confirmModalFAQ").modal("show");
});

//click na confirm za modal kategorije 
$(document).on("click", "#confirmCategory", async function(){
    let categoryId=$("#selectedIdCategory").val();
    let role=$("#selectedIdCategory").attr("data-role");
    let modal=$("#confirmModalCategory");

    if(role=="update"){
        let loc="home.php?page=insertUpdateServiceCategory&role="+role+"&id="+categoryId;
        window.location.href=loc;
    }else if(role=="delete"){
        let objToSend={
            id:categoryId
        };
        ajaxCallBack("models/delete-category.php", "post", "json", objToSend, undefined, undefined, function(response){
            modal.modal('hide');
            setTimeout(() => {
                window.location.reload();
            }, 300);
            
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }
});

//click na confirm za modal usluge
$(document).on("click", "#confirmService", async function(){
    let serviceID=$("#selectedIdService").val();
    let role=$("#confirmService").attr('data-role');
    let modal=$("#confirmModalServices");

    if(role=="update"){
        let loc="home.php?page=insertUpdateService&id="+serviceID+"&role="+role;
        window.location.href=loc;
    }else if(role=="delete"){
        let objToSend={
            id:serviceID
        };
        ajaxCallBack("models/delete-service.php", "post", "json", objToSend, undefined, undefined, function(response){
            modal.modal('hide');
            setTimeout(() => {
                window.location.reload();
            }, 300);
            
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }
});

//click na confirm za modal faq
$(document).on("click", "#confirmFAQ", async function(){
    let id=$("#selectedIdFAQ").val();
    let role=$("#confirmFAQ").attr("data-role");
    let modal=$("#confirmModalFAQ");

    if(role=="update"){
        let loc="home.php?page=insertUpdateFaq&id="+id+"&role="+role;
        window.location.href=loc;
    }else if(role=="delete"){
        let objToSend={
            faqID:id
        };
        ajaxCallBack("models/delete-faq.php", "post", "json", objToSend, undefined, undefined, function(response){
            modal.modal('hide');
            setTimeout(() => {
                window.location.reload();
            }, 300);
            
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }
});


//klik na update podataka firme
$(document).on("click", "#updateCompanyDataButton", async function(){
    let companyName=$("#companyName").val();
    let companyTin=$("#companyTin").val();
    let companyRegNum=$("#companyRegNum").val();
    let companyEmail=$("#companyEmail").val();
    let companyPhone=$("#companyPhone").val();

    let established=$("#companyEstablishDate").val();
    let date=established.split("T")[0];

    let fileInput=$("#companyLogo")[0];
    let file=fileInput.files[0];

    
    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["errorsUpdateCompanyData"];


    let errors = [];

    let regExName = /^[A-Z][a-zA-Z]{2,}$/;
    if(!regExName.test(companyName)){
        let errorName = errorsArray.find(obj => obj.hasOwnProperty('errorCompanyName'));
        errors.push(errorName["errorCompanyName"]);
    }
        

    let regExTin = /^\d{8}$/;
    if(!regExTin.test(companyTin)){
        let errorTin = errorsArray.find(obj => obj.hasOwnProperty('errorTin'));
        errors.push(errorTin["errorTin"]);
    }

    let regExRegNum = /^\d{9}$/;
    if(!regExRegNum.test(companyRegNum)){
        let errorRegNum = errorsArray.find(obj => obj.hasOwnProperty('errorRegNum'));
        errors.push(errorRegNum["errorRegNum"]);
    }

    let regExMail = /^[a-z0-9.]{4,}@[a-z0-9.-]+\.[a-z]{2,}$/;
    if(!regExMail.test(companyEmail)){
        let errorMail = errorsArray.find(obj => obj.hasOwnProperty('errorEmail'));
        errors.push(errorMail["errorEmail"]);
    }

    let regExPhone = /^\+[0-9]{8,12}$/;
    if(!regExPhone.test(companyPhone)){
        let errorPhone = errorsArray.find(obj => obj.hasOwnProperty('errorPhone'));
        errors.push(errorPhone["errorPhone"]);
    }

    
    if(file!=undefined){
        let allowedTypes=["image/svg", "image/png"];

        let errorsImage=checkImages(file, 100, allowedTypes);

        if(!jQuery.isEmptyObject(errorsImage)){
            for(let e of errorsImage){
                if(e=="Image 1: Size too big"){
                    let errorImageSize = errorsArray.find(obj => obj.hasOwnProperty('errorImageSize'));
                    errors.push(errorImageSize["errorImageSize"]);
                }else if(e=="Image 1: Wrong image type"){
                    let errorImageType = errorsArray.find(obj => obj.hasOwnProperty('errorImageType'));
                    errors.push(errorImageType["errorImageType"]);
                }
            }  
        }
    }

    if(errors.length!=0){
        let errorsList=`<ul class="list-unstyled">`;
        for(let e of errors) errorsList+=`<li>${e}</li>`;
        errorsList+=`</ul>`;

        $("#errorsUpdateCompanyData")
        .stop(true, true)
        .removeClass("text-success")
        .addClass("text-danger")
        .hide()
        .removeClass("d-none")
        .html(errorsList)
        .fadeIn(600);
    }else{
        let formData=new FormData();
        formData.append("name", companyName);
        formData.append("tin", companyTin);
        formData.append("regNum", companyRegNum);
        formData.append("email", companyEmail);
        formData.append("phone", companyPhone);
        formData.append("established", date);
        formData.append("image", file);

        //ternarnim operatorom svuda u js-u skratiti kodF
        ajaxCallBack("models/update-company-data.php", "post", "json", formData, false, false, function(response){
                let messageNoChanged = errorsArray.find(obj => obj.hasOwnProperty('messageNotChanged'));
                let messageSuccess = errorsArray.find(obj => obj.hasOwnProperty('messageSuccessfull'));
                $("#errorsUpdateCompanyData")
                    .stop(true, true)
                    .removeClass("d-none text-danger")
                    .addClass("text-success")
                    .hide()
                    .html(response=="Didn't changed"? messageNoChanged["messageNotChanged"]:messageSuccess["messageSuccessfull"])
                    .fadeIn(600, function() {
                        setTimeout(function() {
                            $("#errorsUpdateCompanyData").fadeOut(600, function() {
                                $(this).removeClass("text-success"); 
                            });
                        }, 2000);
                    });

                if(response=="Successfully")
                    setTimeout(function() {
                            window.location.reload();
                        }, 2500);
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }
        
});

//klik na update radnog vremena firme
$(document).on("click", "#buttonUpdateWorkingHour", async function(){
    let monFriMin=parseInt($("#monFriMin").val());
    let monFriMax=parseInt($("#monFriMax").val());

    let satMin=parseInt($("#satMin").val());
    let satMax=parseInt($("#satMax").val());

    let sunMin=parseInt($("#sunMin").val());
    let sunMax=parseInt($("#sunMax").val());

    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["editCompanyWHErrors"];

    let errors=[];
    let regEx=/^(?:[01]?\d|2[0-4])$/;    

    if(!regEx.test(monFriMin) || !regEx.test(monFriMax)|| !regEx.test(satMin) || !regEx.test(satMax)|| !regEx.test(sunMin) || !regEx.test(sunMax)){
        let error1 = errorsArray.find(obj => obj.hasOwnProperty('errorInput'));
        errors.push(error1["errorInput"]);
    }
    if(monFriMin>monFriMax || sunMin>sunMax || satMin>satMax){
        let error2 = errorsArray.find(obj => obj.hasOwnProperty('errorLogic'));
        errors.push(error2["errorLogic"]);
    }

    let objToSend={
        monFriMin:monFriMin,
        monFriMax:monFriMax,
        satMin:satMin,
        satMax:satMax,
        sunMin:sunMin,
        sunMax:sunMax
    };

    if(errors.length==0){
        ajaxCallBack("models/update-working-hours.php", "post", "json", objToSend, undefined, undefined, function(response){
            let messageNoChanges = errorsArray.find(obj => obj.hasOwnProperty('messageNoChanges'));
            let messageSuccess = errorsArray.find(obj => obj.hasOwnProperty('messageSuccess'));
            $("#errorsUpdateWorkingHour")
                .stop(true, true)
                .removeClass("d-none text-danger")
                .addClass("text-success")
                .hide() // sakrij prvo
                .html(response == "Data didn't changed" ? messageNoChanges["messageNoChanges"] : messageSuccess["messageSuccess"])
                .fadeIn(600, function() {
                    setTimeout(function() {
                        $("#errorsUpdateWorkingHour").fadeOut(600, function() {
                            $(this).removeClass("text-success"); 
                        });
                    }, 2000);
                });
        }, function(xhr){
            console.log(xhr.responseText);
        });
    }else{
        let html=`<ul class="list-unstyled">`;
        for(let e of errors)
            html+=`<li>${e}</li>`;
        html+=`</ul>`;

        $("#errorsUpdateWorkingHour")
            .stop(true, true)
            .hide()
            .addClass("text-danger")
            .removeClass("text-success d-none")
            .html(html)
            .fadeIn(600); 
    }
    
});

//read more na stranici za FAQ
$(document).on("click", ".read-more", function(e){
    e.preventDefault();
    let lang=localStorage.getItem("lang") || "srb";
    let $this = $(this);
    let $moreText = $this.prev(".more-text");

    $moreText.slideToggle(200, function(){
        if($moreText.is(":visible"))
            $this.text(lang=="srb" ? "Pročitaj manje" : "Read less");
        else 
            $this.text(lang=="srb" ? "Pročitaj više" : "Read more");
    });
});

//prikazivanje modala na stranici home(na klik na +)
$(document).on("click", "#addNewInvoice", function(e){
    e.preventDefault();

    var modal = new bootstrap.Modal($("#modalInvoices")[0]);
    $("#deleteInvoiceButton, #cancelInvoiceButton, #modalDeleteInvoiceTitle").addClass("d-none");
    $("#personButtonModal, #companyButtonModal, #modalInvoicesQuestion").removeClass("d-none");
    modal.show();
});

//klik na dugme fizicko lice u modalu za fakture
$(document).on("click", "#personButtonModal", function(){
    window.location.href="home.php?page=insertUpdateInvoicePerson&role=insert&type=person";
});

//klik na dugme firma u modalu za fakture
$(document).on("click", "#companyButtonModal", function(){
    window.location.href="home.php?page=insertUpdateInvoiceCompany&role=insert&type=company";
});

//ucini prvo slovo velikim
function capitalizeFirstLetter(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

//klik na ikonicu edit/delete invoice
$(document).on("click", ".editDeleteInvoice", function(e){
    e.preventDefault();
    let role=$(this).data("role");
    let id=$(this).data("id");
    let invNum=$(this).data("number");
    let type=$(this).data("type");
    
    
    if(role=="update" && type=="person"){
        let loc="home.php?page=insertUpdateInvoicePerson&role=update&id="+id+"&type="+type;
        window.location.href=loc;
    }else if(role=="update" && type=="company"){
        let loc="home.php?page=insertUpdateInvoiceCompany&role=update&id="+id+"&type="+type;
        window.location.href=loc;
    }else if(role=="delete"){
        var modal = new bootstrap.Modal($("#modalInvoices")[0]);
        modal.show();

        
        $("#personButtonModal, #companyButtonModal, #modalInvoicesQuestion").addClass("d-none");
        
        $("#deleteInvoiceButton, #cancelInvoiceButton, #modalDeleteInvoiceTitle").removeClass("d-none");

        let lang=localStorage.getItem("lang") || "srb";
        $("#modalDeleteInvoiceTitle").empty();

        let text="";
        if(lang=="srb")
            text+="Jeste li sigurni da želite da izbrišete fakturu broj ";
        else if(lang=="eng")
            text+="Are you sure you want to delete invoice no. ";
        
        $("#modalDeleteInvoiceTitle").append(text+invNum+"?");
        $("#deleteInvoiceButton").attr("data-id", id);
        
        $("#cancelButton").off("click").on("click", function(){
            $("#modalInvoices").modal("hide");
        });
    }
});

//klik na delete u modalu za brisanje fakture
$(document).on("click", "#deleteInvoiceButton", function(e){
    e.preventDefault();
    let id=$(this).attr("data-id");

    let objToSend={
        id:id
    };

    ajaxCallBack("models/delete-invoice-by-id.php", "post", "json", objToSend, undefined, undefined, function(response){
        if(response=="Successfully")
            window.location.reload();
    }, function(xhr){
        console.log(xhr.responseText);
    });

    
});

//dodavanje novog reda(usluge) na stranici insert/update invoice
$(document).on("click", "#addInvoiceItem", function(e){
    let lang=localStorage.getItem("lang") || "srb";
    e.preventDefault();
    
     // Novi red sa textboxom, input number i iks za brisanje
        let newRow = $(`
            <div class="row my-2 new-invoice-item" style="display:none;">
    
                <div class="col-6 position-relative">
                    <input type="text" 
                        class="form-control myBlueColor fw-bold itemsOnInvoice" 
                        placeholder="${lang=="srb"?"Naziv usluge":"Service name"}">

                    
                    <div class="list-group text-white blueBackground position-absolute d-none itemsOnInvoiceSuggestion" 
                        style="top: 100%; left: 0; width: 100%; z-index: 1000;">
                    </div>
                </div>

                <div class="col-4">
                    <input type="number" class="form-control myBlueColor fw-bold" 
                        placeholder="${lang=="srb"?"Količina":"Quantity"}" min="1">
                </div>

                <div class="col-2 d-flex align-items-center">
                    <a href="javascript:void(0)" class="remove-invoice-item text-danger fs-4 ms-2">
                        <i class="fa fa-times"></i>
                    </a>
                </div>

            </div>
        `);

        // Ubaci pre „Ukupan odbitak“
        $("#invoiceDeduction").closest(".row").before(newRow);

        // Fade in animacija
        newRow.fadeIn(300);
});

//uklanjanje reda
$(document).on("click", ".remove-invoice-item", function(e){
    e.preventDefault();

    let row = $(this).closest(".new-invoice-item");

    // Fade out animacija, pa ukloni
    row.fadeOut(300, function(){
        $(this).remove();
    });
});

//zajednicka funkcija za slanje back-endu kljucne reci za pretragu kolone
function setupAutocomplete(options){
    /*
        options = {
            inputSelector: "#companyName",
            resultsSelector: "#companyNameResults",
            url: "models/search-company.php",
            dataKey: "word",
            displayField: "company_name"
        }
    */

    $(document).on("keyup", options.inputSelector, function() {
        let string = $(this).val();

        if(string.length < 2) {
            $(options.resultsSelector).addClass("d-none").html("");
            return;
        }

        let objToSend = {};
        objToSend[options.dataKey] = string;

        ajaxCallBack(
            options.url,
            "post",
            "json",
            objToSend,
            undefined,
            undefined,
            function(response) {
                let html = "";

                if(response.length > 0) {
                    response.forEach(item => {
                        html += `
                            <div class="autocomplete-item py-1 px-2 cursor-pointer"
                                 data-value="${item[options.displayField]}"
                                 data-item='${JSON.stringify(item)}'>
                                ${item[options.displayField]}
                            </div>`;
                    });

                    $(options.resultsSelector).removeClass("d-none").html(html);
                }else $(options.resultsSelector).addClass("d-none").html("");
            },
            function(xhr){
                console.log(xhr.responseText);
            }
        );
    });

    // CLICK – kada korisnik klikne na sugestiju
    $(document).on("click", options.resultsSelector + " .autocomplete-item", function() {

        let item = $(this).data("item"); // kompletan objekat iz baze

        // Upis u glavno polje (uvek isto)
        $(options.inputSelector).val(item[options.displayField]);

        // *** SPECIJALNI MOD ZA COMPANY NAME ***
        if(options.inputSelector === "#companyName") {
            $("#companyTin").val(item.tin ?? "");
            $("#companyRegNum").val(item.reg_num ?? "");
        }

        // sakriti listu
        $(options.resultsSelector).addClass("d-none").html("");
    });

    // sakrij kada klikneš van
    $(document).on("click", function(e){
        if(!$(e.target).closest(options.inputSelector + ", " + options.resultsSelector).length){
            $(options.resultsSelector).addClass("d-none").html("");
        }
    });
}

//keyUp za ime
$(document).on("keyup", "#clientName", function(){
    setupAutocomplete({
        inputSelector: "#clientName",
        resultsSelector: "#clientNameResults",
        url: "models/search-users-by-name.php",
        dataKey: "word",
        displayField: "name"
    });
});

//keyUp za prezime
$(document).on("keyup", "#clientSurname", function(){
    setupAutocomplete({
        inputSelector: "#clientSurname",
        resultsSelector: "#clientSurnameResults",
        url: "models/search-users-by-surname.php",
        dataKey: "word",
        displayField: "surname"
    });
});

//keyUp za ime firme
$(document).on("keyup", "#companyName", function(){
    setupAutocomplete({
        inputSelector: "#companyName",
        resultsSelector: "#companyResults",
        url: "models/search-company-by-name.php",
        dataKey: "word",
        displayField: "company_name"
    });
});

//keyUp za ulicu
$(document).on("keyup", "#clientsStreet", function(){
    setupAutocomplete({
        inputSelector: "#clientsStreet",
        resultsSelector: "#clientStreetResults",
        url: "models/search-users-by-street.php",
        dataKey: "word",
        displayField: "street_name"
    });
});

//keyUp za naselje
$(document).on("keyup", "#clientsNeighborhood", function(){
    setupAutocomplete({
        inputSelector: "#clientsNeighborhood",
        resultsSelector: "#clientNeighboorhoodResults",
        url: "models/search-users-by-neighborhood.php",
        dataKey: "word",
        displayField: "neighborhood_name"
    });
});

//keyUp za opstinu
$(document).on("keyup", "#clientsMunicipality", function(){
    setupAutocomplete({
        inputSelector: "#clientsMunicipality",
        resultsSelector: "#clientMunicipalityResults",
        url: "models/search-users-by-municipality.php",
        dataKey: "word",
        displayField: "municipality_name"
    });
});

//keyUp za stavke na fakturi
$(document).on("keyup", ".itemsOnInvoice", function(){
    let $input = $(this); 
    let $suggestBox = $input.closest(".col-6").find(".itemsOnInvoiceSuggestion");

    let string = $input.val();
    let lang = localStorage.getItem("lang") || "srb";

    if(string.length < 2){
        $suggestBox.addClass("d-none").html("");
        return;
    }

    let objToSend = {
        word: string,
        lang: lang
    };

    ajaxCallBack("models/get-services-by-name.php", "post", "json", objToSend, undefined, undefined,
        function(response){

            if(response.length == 0){
                $suggestBox.addClass("d-none").html("");
                return;
            }

            let html = "";
            response.forEach(item => {
                html += `<div class="autocomplete-item py-1 px-2 cursor-pointer"
                        data-value="${item.name}"
                        data-id="${item.id}">
                        ${item.name}</div>`;
            });

            $suggestBox.removeClass("d-none").html(html);
        },
        function(xhr){
            console.log(xhr.responseText);
        }
    );
});

//klik na ponudjenu opciju za uslugu na fakturi
$(document).on("click", ".itemsOnInvoiceSuggestion .autocomplete-item", function(){
    let value = $(this).data("value");
    let id = $(this).data("id") || null;

    let $suggestBox = $(this).closest(".itemsOnInvoiceSuggestion");
    let $input = $suggestBox.closest(".col-6").find(".itemsOnInvoice");

    $input.val(value);
    $input.attr("data-id", id);
    $suggestBox.addClass("d-none").html("");
});

//klik za uklanjanje bloka ponudjenih usluga za fakturu
$(document).on("click", function(e){
    if(!$(e.target).closest(".itemsOnInvoice, .itemsOnInvoiceSuggestion").length){
        $(".itemsOnInvoiceSuggestion").addClass("d-none").html("");
    }
});

//klik na unos/edit fakture
$(document).on("click", "#insertInvoiceButton, #updateInvoiceButton", async function(){
    let id=$(this).attr("data-id");
    let role=$(this).attr("data-role");
    
    let params = new URLSearchParams(window.location.search);
    let type=params.get("type");

    if(id=="")id=null;

    let invoiceNumber=$("#invoiceNum").val();
    let clientsName=$("#clientName").val();
    let clientsSurname=$("#clientSurname").val();
    let clientsStreet=$("#clientsStreet").val();
    let clientsHouseNum=$("#clientsHouseNum").val();
    let clientsNeighborhood=$("#clientsNeighborhood").val();
    let clientsMunipacility=$("#clientsMunicipality").val();
    let clientID=$("#updateInvoiceButton").attr("data-client-id");

    let companyName=$("#companyName").val();
    let companyTin=$("#companyTin").val();
    let companyRegNum=$("#companyRegNum").val();

    if(clientsName==undefined)clientsName=null;
    if(clientsSurname==undefined)clientsSurname=null;
    if(companyName==undefined)companyName=null;
    if(companyTin==undefined)companyTin=null;
    if(companyRegNum==undefined)companyRegNum=null;


    if(!clientID || clientID==undefined || clientID=="" || clientID==null)
        clientID=null;

    let note=$("#invoiceNote").val();
    let status=$("#invoiceStatus").val();
    let deduction=$("#invoiceDeduction").val();
    let materialPrice=$("#materialPrice").val();
    let invoiceItems=getInvoiceItems();

    let lang=localStorage.getItem("lang") || "srb";
    let response = await fetch(`./assets/lang/${lang}.json`);
    let data=await response.json();
    let errorsArray=data["insertUpdateInvoicePersonErrors"];

    let errors=[];
    
    let regExNameSurname = /^[A-ZŽČĐŠĆ][a-zA-ZŽŠĆČĐžšćčđ]{2,}$/;
    let regExStreetName = /^[A-ZŽČĐŠĆa-zžšćčđ0-9][A-Za-zŽŠĆČĐžšćčđ0-9. ]{4,}$/;
    let regExCompanyName=/^[A-Za-zČĆŠĐŽčćšđž0-9 .,'/-]{2,}$/;
    let regExCompanyTin=/^[0-9]{8}$/;
    let regExRegNum=/^[0-9]{9}$/;
    let regExHouseNum = /^[0-9]{1,3}[A-Za-zŽŠČĆĐžšćčđ0-9]*$/;
    let regExMaterialPrice = /^(?:[1-9][0-9]*|0)?$/;
    let regExNeighborHood=/^(?=.{3,}$)[\p{L}0-9 ]+$/u;

    if((!regExNameSurname.test(clientsName) || !regExNameSurname.test(clientsSurname)) && (clientsName!=null && clientsSurname!=null))
        errors.push(errorsArray[0]);

    if(!regExCompanyName.test(companyName) && companyName!=null)
        errors.push(errorsArray[12]);
    if(!regExCompanyTin.test(companyTin) && companyTin!=null)
        errors.push(errorsArray[13]);
    if(!regExRegNum.test(companyRegNum) && companyRegNum!=null)
        errors.push(errorsArray[14]);

    if(!regExStreetName.test(clientsStreet))
        errors.push(errorsArray[1]);
    if(!regExHouseNum.test(clientsHouseNum))
        errors.push(errorsArray[2]);
    /*if(!regExNeighborHood.test(clientsNeighborhood))
        errors.push(errorsArray[3]);*/
    if(!regExNeighborHood.test(clientsMunipacility))
        errors.push(errorsArray[4]);
    if(status=="0")
        errors.push(errorsArray[5]);
    if(!regExMaterialPrice.test(materialPrice))
        errors.push(errorsArray[6]);
    if(invoiceItems.length==0)
        errors.push(errorsArray[7]);

    for (let item of invoiceItems) {
        let qty = parseInt(item.quantity, 10);

        if (isNaN(qty) || qty < 1) 
            errors.push(errorsArray[8]);
    }

    if(materialPrice==undefined || !materialPrice || materialPrice=="" || materialPrice=="0" || materialPrice==null)
        materialPrice=null;


    if(errors.length==0){
       let objToSend={
            invNum:invoiceNumber,
            name:clientsName,
            surname:clientsSurname,
            companyName:companyName,
            companyTin:companyTin,
            companyRegNum:companyRegNum,
            type:type,
            clientID:clientID,
            street:clientsStreet,
            houseNum:clientsHouseNum,
            neighborhood:clientsNeighborhood,
            municipality:clientsMunipacility,
            note:note,
            status:status,
            deduction:deduction,
            invoiceItems:invoiceItems,
            materialPrice:materialPrice,
            role:role,
            id:id,
            lang:lang
       };

        ajaxCallBack("models/insert-update-invoice.php", "post", "json", objToSend, undefined, undefined, function(response){  
            $("#insertUpdateInvoicePersonErrors")
            .stop(true, true)
            .hide()
            .removeClass("d-none")
            .html(response=="No changes"?errorsArray[10]:errorsArray[11])
            .addClass("text-success")
            .removeClass("text-danger d-none")
            .fadeIn(600, function() {
                setTimeout(function() {
                    $("#insertUpdateInvoicePersonErrors").fadeOut(600, function() {
                        $(this).removeClass("text-success"); 
                    });
            }, 2000);
            })
            if(response=="Successfully")
                setTimeout(function(){
                    window.location.href="home.php?page=home";
                }, 1500);
        }, function(xhr){
           if(xhr.responseText==`"Service doesn't exist"`)
                $("#insertUpdateInvoicePersonErrors")
                .stop(true, true)
                .hide()
                .removeClass("d-none")
                .html(errorsArray[9])
                .addClass("text-danger")
                .removeClass("text-success d-none")
                .fadeIn(600)
        });
    }else{
        let html=`<ul class="list-unstyled">`;
        for(let e of errors)
            html+=`<li>${e}</li>`;
        html+=`</ul>`;

        $("#insertUpdateInvoicePersonErrors")
        .stop(true, true)
        .hide()
        .removeClass("d-none")
        .html(html)
        .addClass("text-danger")
        .removeClass("text-success d-none")
        .fadeIn(600);
    }
    
});

//sort by invoice number
$(document).on("change", "#ddlSortByInvNum", function(){
    let lang = localStorage.getItem("lang") || "srb";
    let value = $(this).val();

    if(value!=0){
        activeFilters.sortInvNum = value;
        activeFilters.sortInvSum = null;
        $("#ddlSortByInvSum").val("0");
    }else activeFilters.sortInvNum = null;

    renderInvoices($("#tableInvoices"), lang);
});

//sort by invoice sum
$(document).on("change", "#ddlSortByInvSum", function(){
    let lang = localStorage.getItem("lang") || "srb";
    let value = $(this).val();


    if(value != "0"){
        activeFilters.sortInvSum = value;
        activeFilters.sortInvNum = null;
        $("#ddlSortByInvNum").val("0");  
    }else activeFilters.sortInvSum = null;

    renderInvoices($("#tableInvoices"), lang);
});

//filter by invoice status
$(document).on("change", "#ddlFilterByInvStatus", function(){
    let lang = localStorage.getItem("lang") || "srb";
    let value = $(this).val();

    activeFilters.status = (value == "0" ? null : value);

    renderInvoices($("#tableInvoices"), lang);
});

//filter by customer type
$(document).on("change", "#ddlFilterByInvClientType", function(){
    let lang = localStorage.getItem("lang") || "srb";
    let value = $(this).val();

    activeFilters.type = (value == "0" ? null : value);

    renderInvoices($("#tableInvoices"), lang);
});

//pravljenje i download pdf dokumenta
$(document).on("click", ".downloadPdf",  function(e){
    e.preventDefault();
    
    let lang=localStorage.getItem("lang") || "srb";
    let invNum=$(this).attr("data-number");

    let content="";

    let invoice=allInvoices.filter(inv=>inv.inv_number==invNum);
    invoice=invoice[0];

    objToSend={
        id:invoice.id,
        lang:lang
    };

    let logoUrl = "http://localhost/vezbanje/project/assets/images/company_logo/logo.png";

    ajaxCallBack("models/get-data-for-pdf.php", "post", "json", objToSend, undefined, undefined, function(response){
        content+=`<div class="header">
            <div class="logo">
                <img style="width:150px;" alt="logo" src="${logoUrl}">
            </div>
            <div class="invoice-info">
                <p>${lang=="srb"?"Telefon":"Telephone"}: ${response.companyData.telephone}</p>
                <p>Email: ${response.companyData.email}</p>
                <p>${lang=="srb"?"PIB":"TIN"}: ${response.companyData.tin}</p>
                <p>${lang=="srb"?"Matični":"Registry number"}: ${response.companyData.reg_number}</p>
            </div>
            <div class="clearfix"></div>
        </div>

        <hr>
        <h1 class="invoice-title">${lang=="srb"?"Faktura":"Invoice"} ${response.invoice_data.invoice_number}</h1><br><br>`;
    
        let total=Number(response.invoice_data.total).toFixed(0);
        let material=Number(response.invoice_data.material_price).toFixed(0);

        content+=`
        <div class="invoice-row">
            <div class="client-block">
                <p>${response.customer_data.company!=null? response.customer_data.company: (response.customer_data.name +" "+response.customer_data.surname)}</p>
                
                ${response.customer_data.reg_num!=null ? `
                <p>${lang=="srb"?"PIB":"TIN"}: ${response.customer_data.tin}</p>
                <p>${lang=="srb"?"Matični":"Registry number"}: ${response.customer_data.reg_num}</p>
                ` : ""}

                <p>${lang=="srb"?"Adresa":"Address"}: ${response.customer_data.street} ${response.customer_data.house_number}, ${response.customer_data.neighborhood}</p>
            </div>

            <div class="items-block">
                <ul class="list-unstyled">
                    ${response.items.map(i => `
                        <li>${i.name} <br> ${i.quantity} x ${i.new_price!=null?i.new_price:i.price} RSD</li>
                    `).join("")}
                </ul>

            ${response.invoice_data.notes ? `<p class="right">${response.invoice_data.notes}</p>` : ""}
            ${response.invoice_data.material_price!=null ? `<p class="right">${lang=="srb"?"Materijal":"Material"}: ${material} RSD</p>` : ""}
            ${response.invoice_data.deduction!=null ? `<p class="right">${lang=="srb"?"Odbitak":"Deduction"}: ${response.invoice_data.deduction} RSD</p>` : ""}
            <p class="myBlueColor right fw-bold">${lang=="srb"?"Ukupno":"Total"}: ${total} RSD</p>
         </div></div><hr>`;

        let date=response.invoice_data.created_at;
        let parsed = new Date(date.replace(" ", "T"));
        let formattedDate =
            parsed.getDate().toString().padStart(2, "0") + "." +
            (parsed.getMonth() + 1).toString().padStart(2, "0") + "." +
            parsed.getFullYear()+".";

        content+=`<br><br><br><br><hr class="line-sign">
        <p class="right">${lang=="srb"?"Pečat":"Seal"}</p>
        <p class="right">${formattedDate}</p>`;

        // kreiramo formu i submitujemo POST
        form = $('<form action="models/generate-pdf.php" method="post"></form>');
        form.append('<input type="hidden" name="html" value="'+ encodeURIComponent(content) +'">');
        form.append(`<input type="hidden" name="invNum" value="${invNum}">`);
        $('body').append(form);
        form.submit();
        form.remove();
    }, function(xhr){
        console.log(xhr.responseText);
    });
});

//checkbox za materijal
$(document).on("change", "#hasMaterial", function () {
    let lang = localStorage.getItem("lang") || "srb";

    if ($(this).is(":checked")) {
        // fade-in
        $("#materialName").closest("div").hide().removeClass("d-none").fadeIn(400);
        $("#materialPrice").closest("div").hide().removeClass("d-none").fadeIn(400);

        // enable
        $("#materialName").prop("disabled", true);
        $("#materialPrice").prop("disabled", false);
        $("#materialPrice").prop("min", 0);

        
        $("#materialName").val(lang == "srb" ? "Materijal" : "Material");
    } else {

        // fade-out
        $("#materialName").closest("div").fadeOut(300, function () {
            $(this).addClass("d-none");
        });
        $("#materialPrice").closest("div").fadeOut(300, function () {
            $(this).addClass("d-none");
        });

        // disable
        $("#materialName").prop("disabled", true);
        $("#materialPrice").prop("disabled", true);

        // reset
        $("#materialName").val("");
        $("#materialPrice").val("");
    }
});

//klik na ikonicu info invoice
$(document).on("click", ".invoicePreview", function(e){
    e.preventDefault();
    let id=$(this).attr("data-id");
    let lang=localStorage.getItem("lang") || "srb";

    let objToSend={
        id:id,
        lang:lang
    };

    ajaxCallBack("models/get-invoice-info.php", "post", "json", objToSend, undefined, undefined, function(response){
        let info=response.info[0];
        let items=response.invoice_items;

        $("#invoiceModalInfoNumber").empty();
        $("#invoiceModalInfoCreateDate").empty();
        $("#modalInfoItems").empty();

        if(lang=="srb")
            $("#invoiceModalInfoNumber").append("Faktura broj: "+info.invNum);
        else if(lang=="eng")$("#invoiceModalInfoNumber").append("Invoice no.: "+info.invNum);
        if(lang=="srb")
            $("#invoiceModalInfoCreateDate").append("Kreirano: "+info.createdAt);
        else if(lang=="eng")$("#invoiceModalInfoCreateDate").append("Created at: "+info.createdAt);

        let html=`<ul class="list-unstyled">`;
        for(let i of items)
            html+=`<li><span class="myBlueColor fw-bold">${i.quantity}</span> x ${i.name}</li>`;
        
        html+=`</ul>`;

        if(info.material!=null)
            html+=`<p>${lang=="srb"?"Materijal: ":"Material: "}${Number(info.material).toFixed(0)}</p>`;
        if(info.deduction!=null)
            html+=`<p>${lang=="srb"?"Odbitak":"Deduction:"} - ${Number(info.deduction).toFixed(0)}</p>`;
        html+=`<strong class="myBlueColor">${lang=="srb"?"Ukupno:":"Total:"} ${Number(info.total).toFixed(0)} RSD</strong>`;

        $("#modalInfoItems").append(html);
        
        var modal = new bootstrap.Modal($("#modalInvoiceInfo")[0]);
        modal.show();
    }, function(xhr){
        console.log(xhr.responseText);
    });
    
});

//pokupi vrednosti svake stavke sa fakture
function getInvoiceItems() {
    let items = [];

    $(".new-invoice-item").each(function() {
        let row = $(this);
        let serviceName = row.find('input[type="text"]').val();
        let quantity = row.find('input[type="number"]').val();
        let id = row.find('input[type="text"]').attr("data-id");
        let itemID=row.find('input[type="text"]').attr("data-item-id");

        if(!id || id==undefined || id=="" || id==null)id=null;
        // dodajemo objekat u niz
        items.push({
            serviceName: serviceName,
            quantity: quantity,
            id:id,
            itemID:itemID
        });
    });

    return items;
}

//ispisi formu za unos/izmenu kategorije usluge
function writeTableServiceCategory(element, role, data){
    let HTML="";
    for(let item of data){ 
                        if(item.header) 
                            HTML += `<h4 class="mb-4 text-center">${item.header}</h4>`;
                        else if(item.title) 
                            HTML += `<div class="form-group my-2">
                                        <label class="form-label">${item.title}</label>
                                        <input type="text" class="form-control fw-bold myBlueColor" id="${item.id}">
                                    </div>`;
                        
                    }
                    
                    HTML += `<div class="form-group col-12 col-sm-6 col-lg-3 mx-auto mt-4">`;

                    if(role == "update"){
                        let obj = data.find(item => item.buttonTitleUpdate != undefined);
                        if(obj) 
                            HTML+=`<input type="button" id="${obj.id}" class="btn btn-primary w-100 w-md-25" value="${obj.buttonTitleUpdate}"/></div>`;
                        
                    }else if(role == "insert"){
                        let obj = data.find(item => item.buttonTitleInsert != undefined);
                        if(obj) 
                            HTML+=`<input type="button" id="${obj.id}" class="btn text-white blueBackground w-100 w-md-25" value="${obj.buttonTitleInsert}"/>`;
                        
                    }
                    HTML+=`<div id="errorsInsertChangeCategory" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none">
                        </div></div>`;

                    element.append(HTML);
}

//ispisi formu za unos/izmenu same usluge
function writeFormInsertUpdateService(element, role, service, data, lang){
    let HTML="";
    
    let titleObj = data.find(x => x.header != undefined);

    HTML+=`<div class="row g-3"><h4 class="text-center my-3">${titleObj.header}</h4>`;
    for(let item of data){
    if(item.header==undefined && item.buttonTitleUpdate==undefined && item.buttonTitleInsert==undefined){
        let colClass = item.structure == "2" ? "col-12 col-md-6" : "col-12";

        HTML += `<div class="${colClass}"><div class="form-group">`;

        if(item.title != undefined){
            HTML += `<label class="form-label">${item.title}</label>
                     <input type="text" class="form-control myBlueColor fw-bold" id="${item.id}" name="serviceName">`;
        }
        else if(item.ddlCategoryLabel != undefined){
            HTML += `<label class="form-label">${item.ddlCategoryLabel}</label>
                     <select id="${item.id}" class="form-select myBlueColor fw-bold" name="category_id"></select>`;

            ajaxCallBack("models/get-all-categories.php", "get", "json", null, undefined, undefined, function(res){
                let optionsHTML = `<option value="0">${lang == "srb" ? "Izaberite" : "Select"}</option>`;
                for(let r of res){
                    let selected = (role=="update" && r.id==service.category_id) ? "selected" : "";
                    optionsHTML += `<option value="${r.id}" ${selected}>${lang=="srb"?r.name:r.name_eng}</option>`;
                }
                $("#ddlCategoryService").append(optionsHTML);
            }, function(xhr){ console.log(xhr); });
        }
        else if(item.noteLabel != undefined)
            HTML += `<label class="form-label">${item.noteLabel}</label>
                     <textarea id="${item.id}" class="form-control myBlueColor fw-bold" rows="3"></textarea>`;
        
        else if(item.priceLabel != undefined)
            HTML += `<label class="form-label">${item.priceLabel}</label>
                     <input type="number" step="10" min="0" id="${item.id}" class="form-control myBlueColor fw-bold">`;
        

        HTML += `</div></div>`;
    }
}

        let btnObj = data.find(x => role=="update" ? x.buttonTitleUpdate : x.buttonTitleInsert);
        let btnText = role=="update" ? btnObj.buttonTitleUpdate : btnObj.buttonTitleInsert;

        HTML+=`<div class="form-group col-12 col-md-6 col-lg-3 mx-auto mt-4">
            <input type="button" id="${btnObj.id}" class="btn text-white blueBackground w-100 w-md-25" value="${btnText}"/>
            <div id="errorsInsertUpdateService" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none">
            </div></div>`;
                        
        element.append(HTML);

        if(role=="update" && service!=null){
            $("#nameServiceSerbian").val(service.name);
            $("#nameServiceEnglish").val(service.name_eng);
            $("#noteSrb").val(service.note_srb);
            $("#noteEng").val(service.note_eng);
            $("#price").val(service.price);
            $("#newPrice").val(service.new_price);
        } 
}

//ispis forme za unos/izmenu faq
function writeFormInsertUpdateFaq(element, role, data, faqID){
    let html="";
    for(let item of data){
        if(item.header!=undefined)
            html+=`<h4 class="text-center">${item.header}</h4>`;
        if(item.label!=undefined)
            html+=`<div class="form-group my-3">
                    <label for="" class="form-label">${item.label}</label>
                    <textarea class="form-control myBlueColor fw-bold" id="${item.txtAreaID}" rows="${item.rows}"></textarea></div>`;
    }
    let btnUpdate=data.find(obj => obj.hasOwnProperty('buttonUpdateTitle'));
    let btnInsert=data.find(obj => obj.hasOwnProperty('buttonInsertTitle'));

    html+=`<div class="form-group col-12 col-md-6 col-lg-3 mx-auto mt-4">
    <input type="button" id="${role=="update"?btnUpdate["id"]: btnInsert["id"]}" data-id="${role=="update"? faqID:""}" class="btn text-white blueBackground w-100 w-md-25" value="${role=="update"?btnUpdate["buttonUpdateTitle"]: btnInsert["buttonInsertTitle"]}"/></div>
    <div id="errorsInsertUpdateFaq" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none">
    </div>`;

    element.append(html);
}

//ispis forme za unos/izmenu fakture za fizicka lica
function writeFormInsertUpdateInvoice(element, role, data, invID){
    let HTML=`<form class="p-2" action="" method="post">`;
            let currentRow = 0;

            for (let i = 0; i < data.length; i++) {

               if (data[i].headerInsert != undefined || data[i].headerUpdate != undefined) {
                    let headerText = role == "insert" ? data[i].headerInsert : data[i].headerUpdate;
                    HTML += `<h2 class="text-center py-3">${headerText}</h2>`;
                    continue;
                }

                // Button skip
                if (data[i].buttonInsertLabel != undefined || data[i].buttonUpdateLabel != undefined) continue;

                // Ako počinje novi row → zatvori prethodni i otvori novi
                if (data[i].row != currentRow) {
                    if (currentRow != 0) HTML += `</div>`; // zatvori prethodni row
                    HTML += `<div class="row my-2">`; // otvori novi row
                    currentRow = data[i].row;
                }

                // Render polja
                let item = data[i];

                // TEXT / NUMBER / SELECT / TEXTAREA
                if (item.type != "plusIcon") {
                    
                    HTML += `<div class="${item.col} my-1">`;
                    if (item.label != undefined) 
                        HTML += `<label class="form-label">${item.label}</label>`;
                    

                    if (item.type == "textarea") 
                        HTML += `<textarea id="${item.inputID}" rows="5" class="form-control myBlueColor fw-bold"></textarea>`;
                    else if (item.type == "select") 
                        HTML += `<select id="${item.inputID}" class="form-select myBlueColor fw-bold"></select>`;
                    else if (item.type == "checkbox") 
                        HTML += `<input id="${item.inputID}" type="checkbox" class="form-check-input ms-2">`;
                    else {
                        HTML += `<input id="${item.inputID}" type="${item.type}" class="form-control myBlueColor fw-bold"
                                ${item.disabled ? item.disabled : ""}
                                ${item.step != undefined ? `step="${item.step}"` : ""}>
                        `;
                    }
                    if(item.inputID!=undefined && item.idResults!=undefined)
                        HTML+=`<div id="${item.idResults}" 
                        class="list-group text-white blueBackground position-absolute d-none" 
                        style="z-index: 1000;"></div>`;
                    

                    HTML += `</div>`;
                }

                // PLUS ICON
                else {
                    HTML += `
                        <div class="${item.col} d-flex align-items-center my-3">
                            <label class="form-label me-3">${item.label}</label>
                            <a href="" class=""><i class="fa fa-plus fs-3 text-primary cursor-pointer" id="addInvoiceItem"></i></a>
                        </div>
                    `;
                }
            }

            // Zatvori poslednji row
            HTML += `</div>`;

            // Submit dugme insertUpdateInvoicePersonErrors
            let buttonInsert = data.find(obj => obj.buttonInsertLabel);
            let buttonUpdate = data.find(obj => obj.buttonUpdateLabel);
            HTML += `
                <div class="form-group col-12 col-md-6 col-lg-3 mx-auto mt-5">
                    <input type="button" id="${role=="insert"?buttonInsert["buttonID"]:buttonUpdate["buttonID"]}" 
                    class="btn text-white blueBackground w-100" data-role="${role=="insert"?buttonInsert["role"]:buttonUpdate["role"]}" data-id="${invID==null?"":invID}" value="${role=="insert"?buttonInsert["buttonInsertLabel"]:buttonUpdate["buttonUpdateLabel"]}"/>
                    <div id="insertUpdateInvoicePersonErrors" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none"></div>
                </div>
            `;

            HTML += `</form>`;
            element.append(HTML);
}

//dodavanje postojecih redova(stavke na fakturi) na update-u
function writeExistingRows(data){
    let lang=localStorage.getItem("lang") || "srb";
    
    for(let i=0;i<data.length;i++){
        let newRow = $(`
            <div class="row my-2 new-invoice-item" style="display:none;">
        
            <div class="col-6 position-relative">
                <input type="text" data-item-id="${data[i].itemID}"
                    class="form-control myBlueColor fw-bold itemsOnInvoice" 
                    placeholder="${lang=="srb"?"Naziv usluge":"Service name"}">

                        
                <div class="list-group text-white blueBackground position-absolute d-none itemsOnInvoiceSuggestion" 
                    style="top: 100%; left: 0; width: 100%; z-index: 1000;">
                </div>
            </div>

            <div class="col-4">
                <input type="number" class="form-control myBlueColor fw-bold quantityInput" 
                    placeholder="${lang=="srb"?"Količina":"Quantity"}" min="1">
            </div>

            <div class="col-2 d-flex align-items-center">
                <a href="javascript:void(0)" class="remove-invoice-item text-danger fs-4 ms-2">
                    <i class="fa fa-times"></i>
                </a>
            </div></div>`);

            
            $("#invoiceDeduction").closest(".row").before(newRow);
            newRow.fadeIn(300);

            newRow.find(".itemsOnInvoice").val(data[i].name);
            newRow.find(".itemsOnInvoice").attr("data-id", data[i].id);
            newRow.find(".quantityInput").val(data[i].quantity);
    }
}

//ispis tabele na pocetnoj strani(invoices)
function writeInvoices(element, lang, data){
    let HTML = "";

    HTML+=`<thead class="tableHeader">`;
    for(let item of data)
        if(item.title != undefined)
            HTML += `<th class="${item.class ? item.class : ""}">${item.title}</th>`;
    
    HTML+=`</thead><tbody></tbody>`; 
    
    element.html(HTML);

    ajaxCallBack("models/get-all-invoices.php", "get", "json", null, undefined, undefined,
        function(response){
            allInvoices = response;
            renderInvoices(element, lang);
        },
        function(xhr){
            console.log(xhr.responseText);
        }
    );
}

//render-filtriranj i sortiranja(kao i sam ispis tbody)
function renderInvoices(element, lang){
    let filtered = [...allInvoices];

    //filteri
    if(activeFilters.status)
        filtered = filtered.filter(inv => inv.status==activeFilters.status);

    if(activeFilters.type)
        filtered=filtered.filter(inv => inv.customer_type==activeFilters.type);

    // SORT: invoice number 
    if(activeFilters.sortInvNum){
        filtered.sort((a, b) => {
            let numA = a.inv_number.split("-").map(Number);
            let numB = b.inv_number.split("-").map(Number);

            // numA[0] = godina, numA[1] = broj
            if(activeFilters.sortInvNum=="invNumAsc")
                return numA[0] - numB[0] || numA[1] - numB[1];
            else return numB[0] - numA[0] || numB[1] - numA[1];
        });
    }

    // SORT: suma fakture (total)
    if(activeFilters.sortInvSum){
        filtered.sort((a, b) => {
            if(activeFilters.sortInvSum=="invSumAsc")
                return a.total - b.total;
            else return b.total - a.total;
        });
    }

    let HTML="";

    if(filtered.length==0){
        HTML += `<tr><td colspan="6" class="fst-italic">${lang=="srb"?"Trenutno nema faktura":"Currently no invoices"}</td></tr>`;
        HTML+=`<tr><td class="blueBackground text-white" colspan="6">
                <a href="#" id="addNewInvoice" class="link-light">
                    <i class="fa fa-plus fa-lg my-3"></i>
                </a></td></tr>`;
        element.find("tbody").html(HTML);
        return;
    }

    let statusArraySrb=["Na čekanju", "Plaćeno", "Otkazano"];

    for(let r of filtered){
        HTML+=`<tr><td class="d-none d-lg-block">${r.inv_number}</td>`;

        if(r.name==null && r.surname==null)
            HTML+=`<td>${r.company_name}</td>`;
        else HTML+=`<td>${r.name} ${r.surname}</td>`;

        HTML+=`<td>${r.street} ${r.house_number}, ${r.neighborhood}</td>
               <td class="d-none d-lg-block">${r.inv_created_at}</td>`;

        if(lang=="eng")
            HTML+=`<td>${capitalizeFirstLetter(r.status)}</td>`;
        else{
            switch(r.status){
                case "pending": HTML+=`<td>${statusArraySrb[0]}</td>`; break;
                case "cancelled": HTML+=`<td>${statusArraySrb[2]}</td>`; break;
                case "paid": HTML+=`<td>${statusArraySrb[1]}</td>`; break;
            }
        }

        HTML+=`<td><div class="d-flex flex-column flex-md-row justify-content-around">
                    <a href="" data-id="${r.id}" data-role="preview" class="link-dark mt-2 invoicePreview"><i class="fa-solid fa-circle-info fa-lg"></i></a>
                    <a href="javascript:void(0)" data-id="${r.id}" data-number="${r.inv_number}" class="link-dark mt-2 downloadPdf"><i class="fa-solid fa-file fa-lg"></i></a>
                    <a href="" data-id="${r.id}" data-role="update" data-type="${r.customer_type}" class="link-dark mt-2 editDeleteInvoice"><i class="fa fa-pencil fa-lg"></i></a>
                    <a href="" data-id="${r.id}" data-number="${r.inv_number}" data-role="delete" class="link-dark mt-2 editDeleteInvoice"><i class="fa fa-trash fa-lg"></i></a>
                </div></td>`;
    }

    HTML += `<tr><td class="blueBackground text-white" colspan="6">
                <a href="#" id="addNewInvoice" class="link-light">
                    <i class="fa fa-plus fa-lg my-3"></i>
                </a></td></tr>`;

    element.find("tbody").html(HTML);
}

//moze se koristiti i za vise slika
function checkImages(files, sizeLimit, allowedTypes) {
    let allErrors = [];

    if (!Array.isArray(files)) 
        files = [files];
    
    files.forEach((file, index) => {
        let sizeInKB = (file.size / 1024).toFixed(0);
        let errors = [];

        if (sizeInKB > sizeLimit)
            errors.push(`Image ${index + 1}: Size too big`);

        if (!allowedTypes.includes(file.type))
            errors.push(`Image ${index + 1}: Wrong image type`);

        if (errors.length > 0)
            allErrors.push(...errors);
    });

    return allErrors;
}





