# ZAP Scanning Report

ZAP by [Checkmarx](https://checkmarx.com/).


## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 0 |
| Medium | 1 |
| Low | 6 |
| Informational | 4 |




## Insights

| Level | Reason | Site | Description | Statistic |
| --- | --- | --- | --- | --- |
| Low | Exceeded High | http://localhost:8080 | Percentage of responses with status code 5xx | 73 % |
| Info | Informational | http://localhost:8080 | Percentage of responses with status code 2xx | 2 % |
| Info | Exceeded Low | http://localhost:8080 | Percentage of responses with status code 4xx | 23 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with content type application/json | 86 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with content type image/jpeg | 1 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with content type text/html | 7 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method DELETE | 1 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method GET | 55 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method PATCH | 6 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method POST | 36 % |
| Info | Informational | http://localhost:8080 | Count of total endpoints | 119    |
| Info | Informational | http://localhost:8080 | Percentage of slow responses | 1 % |







## Alerts

| Name | Risk Level | Number of Instances |
| --- | --- | --- |
| Buffer Overflow | Medium | 3 |
| A Server Error response code was returned by the server | Low | 97 |
| Application Error Disclosure | Low | 12 |
| Cookie without SameSite Attribute | Low | Systemic |
| Cross-Origin-Resource-Policy Header Missing or Invalid | Low | Systemic |
| Timestamp Disclosure - Unix | Low | 1 |
| Unexpected Content-Type was returned | Low | 11 |
| A Client Error response code was returned by the server | Informational | 19 |
| Authentication Request Identified | Informational | 1 |
| Non-Storable Content | Informational | Systemic |
| Session Management Response Identified | Informational | 12 |




## Alert Detail



### [ Buffer Overflow ](https://www.zaproxy.org/docs/alerts/30001/)



##### Medium (Medium)

### Description

Buffer overflow errors are characterized by the overwriting of memory spaces of the background web process, which should have never been modified intentionally or unintentionally. Overwriting values of the IP (Instruction Pointer), BP (Base Pointer) and other registers causes exceptions, segmentation faults, and other process errors to occur. Usually these errors end execution of the application in an unexpected way.

* URL: http://localhost:8080/api/friends/search%3Ffield=NAME&query=ZAP&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (field,limit,query)`
  * Method: `GET`
  * Parameter: `field`
  * Attack: `bLOyYBVDwrjFMnPZWaZSQHJTWUAalAFfjwwCJfmpbVBskXtRJGxvnAUEErqxdfIwuDFdAVbZRcfVkadrilHMpVWvyireWmavPtJiKgaAihgmaXoCjPgmjkcuiHpdkawqPNoHUtIYLvnAlVBibiewxJMXGfcsAVOMVZZEjIFlDmkIpFHLOyfhAmRLpxcUcPVVZLuJimcNeLNvyHRMPHUqllDEJKmpMADIAcQELTSILhKOqXEmxAJANRtnhdXnEuapMkKycRyQNLZOnsWefIxomFqAYoWYdExytNXAlMKKJGPuoMQvovxWytKSkCUwQdfyrFhvNQJAQOWQbVLRZWYWfiPUOOayQZsgXBiUhqyVFuyMUgHeRmtKsbaawiuMSNabfyuCNHBmpCVdeGNFUQUjHNvQMYlkOAcMjuOrQvmSUMsqmbVEVvRbAaYluPLBaLuPbRNCBnoowqSAELWetNqrkjmmBaCOLFeSoObaOVlDSTChFtQAESMSOAqUrYdXfIgURSJvsPbiQnQEgCfodOXRUwbXgUVixcjGtOSFMhCOiTQmGMfsUbPUxcORgmIfhPVmwEAIimYopljoJhnFsgiDxnybvdIVtoOGREFhLmHFjACLcLWoxeltDnFRoXQYIHxrUwmWiGOaGWKKDIiHjFayyaRMrTPvSboFYyVBHmWTUXeOylXDbFqlVrfsFyDBHiemtbSXRoxNyBhSTUxyFEkIWDGKibZaJLYvgkmiHReRYxWngFtchxnQadBLVRkqPtbiiNUrINGgkmKtfjBACWgsBQHVxJMKfDedSsLgOLTohmdatrcuJUJxAoCDaiQpKHiIBTYfatXjfLDteJVWptqgtmsfTGrMMhULsDooZwBXajZTjxCfNDlOdpefmGoibhRtomCoaMhlgXksIJxfjKgBWrFlcpGYNUvHHnLRKlCBxXtJQgVEJfTDnXZQicdTMIZaQhDhrsYmKWbUerpgwSLHCYvlQrOncuqRUFZkGvpoQfRADCZUlsoCXssxjGdKHfabqIIKPJdPBenMisKbWojwrhrPcwegOAOSFjQcHnJJcfylQsgJylxLVnNEgNneTwNjuRgyxnfiudsFGGBGtOxtkxCMqgatfVqVUNSwGGnpULVtCnofLMaJxyDafkjdLuncUphTHjTbhuNpOEpBepAofNGhwinWIUDFoLQLiiGmRltHXrdSbHHgmqRstuJaJGSEiibiPWhmTdaqIfkqRioYkTgdUxknFtxTEfNrYMuxaCWqgTcuOcNoqrkkoqCBkgsYJvUZmsqItkpfCnnBbuFGewmqJKrgGvfTsLPHGfFPQJOPJanOgRuSjiuUXYRVenyOBtKCZYFxcrriexUhXrEZcYGPxZlpnWYCFvuTucwcdmuHYsGyOlbgsvjsTNtkVJrotXoLPxCONGssBeJJLqKdORGbeMHSRjnmmAZjjQvJAMIhgWmXRtZDxswABjsxWgyWJVQnZtYJwqJQZyfmlvnbdFCDbVSHGfiNidXyELHawDIbiDDdhJOXqVpppIegcCvWAGcqSADmRKmPMMtCCNYodLQSiggmRoCyGkOnTFCVnZhwxsXLLdykESMSmGueNoJNMARkEYCOeyDFFVyunvsrSnUJCYdxLBjFapDxXsiYostoKFEYLsIgZxOjYCJJOFeacPXPHCPewOeRutNdRwdRWCCHjieWYCkMyvVEyYNQiqhPbDytZVvbkwbnlvUbxtTTwBVyaIoAZMVOQQQjcYpmqRvLRJWxFfLWfvMATuQwJIKGBRIUfHyTbVayvwJjHcmiRokGpBAbwtKLlZWCCFkFbZwqImFIPnhfTXovyqnOpMdsDkVqRmdEbpKrxJpccyjikYneLJhDHEQMVafhKhuOWkcIYFiuNDToADQgqXMyNLBcsdrSVrShnZChEWiEqOcHFUkQsiyUFQBmnclUZbyxbUGTAkPCnJBtHxQLOwDTPBLXVvyLHyeYcnpKYabRFQhdouBWwKcLeKlSHhwuyMKbALYHJxEnCCgaHdOpcuLGnKkryAZgIOhuSiswriLTAXLjETUfkjJUSCESxBqWUrRuQRfBpJBwrHxWtOmmCxGpySmNQEwwSiso`
  * Evidence: `Connection: close`
  * Other Info: `Potential Buffer Overflow. The script closed the connection and threw a 500 Internal Server Error.`
* URL: http://localhost:8080/api/friends/search%3Ffield=NAME&query=ZAP&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (field,limit,query)`
  * Method: `GET`
  * Parameter: `limit`
  * Attack: `pclVQMDVUkwjVOMOULUDYvqymxeJParTtSkqalBUpdnIrMMxwHAqEbFVGFkwhZKgFWeXDDSYLGQHmldfNHLyDHaNCeLLGskWrtKkMFfCrWsfBPIaFbdwRPDiODMXxrvWGesuEimhWBkCmnhjIHLxhfXLECMqlBcCPwKfxUhJfcJrtbAYwkdbUnBEKOcsbiEsWDtXgwXVOUpjvMuvAGRxatxGoZBdrwjXRSXIcccWiHyTNmMhApBIEVkFuvLypLeXUuwJIohOKEafTHiELbsuwFfJmKsnEthTbyXGBYoPJGGLlYubLClxetcadpwFyTACSTHAGqRwsjjJlEdmvscPOagBwIkqpTkEWSvjphWFJCHRorebFbfcxnIjFvcmbnFHNBJRdAXDjXHXerxVBTasJjLMMJNFThnBdPiuvEgnIFcpgDSndDrgZWPDgJiTjsClNnpYrboVphnhRTjkVqVnDFPHIOSiSEiDNwAlZRURoyfUqQhXQwOClPfiDpcrbuhJECuVJNInhfpDyAvnKZlqnjRAVscVEJSqCMoiwZZHZNniUYSiyOwQovBiUELJkqsKdxLUBKMWOfnSHAANEgDoYhDKEglUYmJKTtfvsBgKyZyxaRkVADpDrHENohgDMlKMLMMmMscVBMtbhanlLSBPILmsRSeALKeYOiSRxciBWHAHRFVxIXdiVmtPZqyQBlmMPDhCmvyfrOIyJimFEFcAXuAaJkkrRwMBFAMQCFyUNVVXepsZQbHIYjdngeHjrIkGpxIqrfrhVltTAgrAiICOqVEojFqqCKXXFsndqoNGyEyLsHjlmQaSSDOvxuNjUfGtrWyaLdAtjfNCkFMeVUqdRnvTCCdKEFXTDeeHRSOTmTJipmBtwtMmpdjTwyYtjQpnrkZEQDMafBXtUkYahBcdJLeHxaqCueZebWiWpfNQdixtYWoOjoLRNgYHXyYygtxXEcvUYsWpVBANbdxHxnOBAPEVFYnFqCeCyVTsNeZJIOpmwSqvUnceKVPXZEZQJjJMcuBLKkwEaOccmvLNEaApbLTUAfdFGhkIpLvcsBqOqtQwJsNWQwGPAdqsmgojnkETuOKEXWdpqrnYtoirwpRfWVVTtqZJwCGdTeRDgavPIAQyAGDJCKfQnVduxsFeiUwjIDuytMsyvkeyKpwBsoXcqLmGWZYrNgrPkdwETsTvQtLQTqjCTiZOHjwErMLkOrefnKdXtucFttMtbLGNGLrDFygTFtdmhoXQlEKhdjwMhmUsZfhOnKWaqyGpmBijBuxXKYLTWgJDZdQiyDgYBqshFiskdAuOlKWVTGZYrwajyhKnxOZwdAjTiPBPDPNcKIGCDjlBBFEFFeBtNQvTNeoWgTBQCPcPUaEKnkhBOWtFZfixMjDXqcKegBKpunUYSFbavQuuWVepEFGWhluqJwJVSSwTkuSJQMNlvUYbOZtoffhsWSAUhUZTVLcLCogiREIdXarSBJqdsOjTPqWvUqPYZfNjgdcvloqEaHDoJvyYJTGibTBwciPERjOCuPpDsyUrqIlAbiDeLlXiFjBlCNcrsYNQumcnTMESFLilwkvxsGZHSZTEWAnDsNntQvnZSTMmIAUJuXCyJVdBOIafZgMPEsMKowspNwAtUmbPfXjfGUANehbEEgjuAeaVsmoGQRVypoeAyvCTTBhWApEBFBoQybSFDGWPVsnPtQUIGAhMRGJkbuTpaklNpXGLNJHKHcdDalABYrvhcZXhiliHirXmBqJYgmhgNuWnnbHRullNpxmiowUlWKkJiYSIyGVDEREtXednVjUZWBloxQqQWgsOOjpkvSuoIZBNDcEDWbHLSZdXlvCveYGiLuCZkaaqcsmCuhdRgxCvDSEvFonFssRkkfOAkSEubMybcsdIJZbHWHecFWHOLZJEWjqtVnkKUhvvDJoltVkEisAqOfAaiMXTjCsJGRXlFqqIaxMiunjCTXIjEcIwoYEFeioSIChXmsDijBkDhpUTnUohYTqepSaVYDVTRasPiKaodOaAExucGQqrDpxxiQXYaVxPSNQDBPEsEOllCGaGMZRlKroygpwZgABgPGYAfpqmbeNamOYBEixHvVqxwfDB`
  * Evidence: `Connection: close`
  * Other Info: `Potential Buffer Overflow. The script closed the connection and threw a 500 Internal Server Error.`
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: `amount`
  * Attack: `welXhVrIIZOoookyIYHMxdNXYxKAGpfReCHVKUYFXwfQUNyYffIQqZQPrewlkZdPEnSrOFUQnOeCYKmAuFCVHeTAeiWrHbMofPKBJSkFjqXnsHFphpmkCFtLTyGLHkAvDBTDWGqihQAFeRGEjgTuXbBucDsbhxdKnEjuhgFocgYQPUhciLFCmawajnaUeTAblqCAUYvAUPfMTHhvTAJChStJftBrGmknFFYPQhaxOXYNkfdoWpiFOsyjfUfIqVfSLDaLFbVOesWAVuRrbPFyrgBFWljhclNJqMRUoRDMMXVsMBFDqsFLabwckQhVnjjBnfxkdJAbytQwDJJWvBxxexEaHEIAsNUgImGgdgBOGCRTchylgqoJfyjUENrtSdBhuCePyYSRvncPsEvGgFmIuumrgFhpQpkNLPscSUoufwqDbuPLVFwFqZmAdCdvPVAdyFnWOYCgWBfNuLOpaQLdnrHFtwLQHXDvqIxRFkoaeFuwwtYGdFhQPisHwlbHJBioABjJPhevQvyOrNlrUWIXCJyoaMgRCbnqEhbMlAZQqUBvijunOwIlQOhNsUFETfUCehMKsAqyJjlofpiTcMBaQGNEUlOqhprmWACSkSSExrKsLXVYggfCKIxPqQIMYiWteQaOdJTeXthEdKrZrYmfvVwaCKOwCFaVFbUasbPiSDquvYPTNBtgtwbXGEZDhoKvWGiyasNefcHKnBeDUjRYOBHmufUjsoMQrgBhmAaQCMXETyIPKrHMtuxTLihXNoRfewSwhkuFdprRfOONsfmUwGTYfjfSHdooPdOsxgnjyFfGbPuICJuDUiTWDGLZpUYIZnmlXBvRceBqENOrmLWsFqKAcJlcNkMFkUCGxDUEMmQKQbZTtulrjBmXDUHSGdoNsJpYRJhxtMpaKRTyOTvScLLaThDtkBIkJnKfdrEuRDNLIAYFkKBQbeZnhaYUiFUXwYykMIAqXXtDAbqYqaYuyrVDsrOIQbMSZcNMXdpQubvpXHKZhPrxflabErdeybjUlCRFwjCtySAewavDsFmsuZUZvBREtjqCHPNPaHZVKlQPnYrRQbcWoymWwKihjYTOhcWkchHreGeVcFURqRZSGrfyHrWIWPfTayYhjmhVnwvKZJJQminvmQOVHAywsKRCFcTEVpksxtwDpIlvLvVBsfZcejoqDTqskQZOVPtIJRLGbnIvUgdSuvsllPYQMuZMZoqpdjQavamHPGtJXjLOJAYKqljrpxMGscTNXuLyAYiTncyXMxXPmQnYxHBtBKXhKMkAMdrmayXGYfwPbsqvPmMrmpoFdrBWhabndyDNxhbmLhycUbOIgQKPbSWeOxGWjqgPpOgbaJAwJjUkyAATSkgpjOGLOXTLvKTGRKpMaDvnEdnfpyqtwbSAOdiyaFwCbQbQYEWvpEnwTRBpvFHFQbEnIdINCXefbRJUhfOkcILDVXnGunlmKuyjvlaMxFcXuciMeiHrZTqfVarQSwYbbcbMfNcjNNRmCUqcXDBPnOvvRCinWKvBaxefwqKrNZxOdyRJNYSgopDgyYplUEfwIDEytcLCiIVbqWmLJMPrjapMgdZpYtUYGUyvnnYjDEEceuyIMLDAhGvyGmJmaGQxNvwdTvdmwRaAJQDAFrQmBXVGCMbCGQXxJSdDbjsNimDLpbICsbKMObIRArgUjfsWEFPWitXFahUpJDecxZnexAoXmYhgoIgPBCmqvvSPdsKXkIlBKogZlZuasnMttGKENYAHkcLgLoApJWPZkvfUHbPLjEPedKlQcUbfMMKZRagBpMBCFgsEUKkOWkVeevNVDApivKDXUvlpPuALHTDRKMgyxeaFRogCsLqyfuctFfJufyekoeVCPedPnGyeOliFwAlgXrfWjptjNdbyDApBBTLSSTfqlsYtLYUrgqUNFiRxivPntcTdmbAtuAwYxXgQbBZvxRVPcGYRXluAxdvPdKlNdZafPdTKSNReESXJjgHfxPHvNxKxfdWmEpHAfeTcarwtvYCUSmivOOCeNlbaxZHhKGaASdUQWougdlabPmnmIIZAgSqbkQNeTmaUnpUtaGCDweOAdJBvGpmlLVsqaIPuglpqPLxY`
  * Evidence: `Connection: close`
  * Other Info: `Potential Buffer Overflow. The script closed the connection and threw a 500 Internal Server Error.`


Instances: 3

### Solution

Rewrite the background program using proper return length checking. This will require a recompile of the background executable.

### Reference


* [ https://community.owasp.org/attacks/Buffer_overflow_attack ](https://community.owasp.org/attacks/Buffer_overflow_attack)


#### CWE Id: [ 120 ](https://cwe.mitre.org/data/definitions/120.html)


#### WASC Id: 7

#### Source ID: 1

### [ A Server Error response code was returned by the server ](https://www.zaproxy.org/docs/alerts/100000/)



##### Low (High)

### Description

A response code of 500 was returned by the server.
This may indicate that the application is failing to handle unexpected input correctly.
Raised by the 'Alert on HTTP Response Code Error' script

* URL: http://localhost:8080/api/friends/friendId
  * Node Name: `http://localhost:8080/api/friends/friendId`
  * Method: `DELETE`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/friendId/
  * Node Name: `http://localhost:8080/api/friends/friendId/`
  * Method: `DELETE`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/
  * Node Name: `http://localhost:8080/api/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/1098276707138435159
  * Node Name: `http://localhost:8080/api/1098276707138435159`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth
  * Node Name: `http://localhost:8080/api/auth`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/
  * Node Name: `http://localhost:8080/api/auth/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/3703964491529499836
  * Node Name: `http://localhost:8080/api/auth/3703964491529499836`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/actuator/health
  * Node Name: `http://localhost:8080/api/auth/actuator/health`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users
  * Node Name: `http://localhost:8080/api/debt-between-users`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/debt-between-users (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/
  * Node Name: `http://localhost:8080/api/debt-between-users/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/5916192693416083221
  * Node Name: `http://localhost:8080/api/debt-between-users/5916192693416083221`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/1827517139620169704
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/1827517139620169704`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files
  * Node Name: `http://localhost:8080/api/files`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/
  * Node Name: `http://localhost:8080/api/files/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/6649177553402080828
  * Node Name: `http://localhost:8080/api/files/6649177553402080828`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image
  * Node Name: `http://localhost:8080/api/files/image`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/
  * Node Name: `http://localhost:8080/api/files/image/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/7899623017194670352
  * Node Name: `http://localhost:8080/api/files/image/7899623017194670352`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile
  * Node Name: `http://localhost:8080/api/files/image/profile`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile/
  * Node Name: `http://localhost:8080/api/files/image/profile/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile/filename/
  * Node Name: `http://localhost:8080/api/files/image/profile/filename/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/friends (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/
  * Node Name: `http://localhost:8080/api/friends/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/4652547917814387595
  * Node Name: `http://localhost:8080/api/friends/4652547917814387595`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search%3Ffield=NAME&=&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (field,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search%3Ffield=http%253A%252F%252Fwww.google.com%252F&query=ZAP&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (field,limit,query)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search%3F=&query=ZAP&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (limit,query)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search/
  * Node Name: `http://localhost:8080/api/friends/search/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/
  * Node Name: `http://localhost:8080/api/groups/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/7397501000809922148
  * Node Name: `http://localhost:8080/api/groups/7397501000809922148`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId
  * Node Name: `http://localhost:8080/api/groups/groupId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/
  * Node Name: `http://localhost:8080/api/groups/groupId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/1833323433531240541
  * Node Name: `http://localhost:8080/api/groups/groupId/1833323433531240541`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/debts%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/groups/groupId/debts (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/debts/
  * Node Name: `http://localhost:8080/api/groups/groupId/debts/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups/groupId/members (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members/
  * Node Name: `http://localhost:8080/api/groups/groupId/members/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/profile/
  * Node Name: `http://localhost:8080/api/profile/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/
  * Node Name: `http://localhost:8080/api/quick-debt/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/5986159287494300311
  * Node Name: `http://localhost:8080/api/quick-debt/5986159287494300311`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId
  * Node Name: `http://localhost:8080/api/quick-debt/debtId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/4940581344902639658
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/4940581344902639658`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users
  * Node Name: `http://localhost:8080/api/users`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/
  * Node Name: `http://localhost:8080/api/users/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/1221845842531224580
  * Node Name: `http://localhost:8080/api/users/1221845842531224580`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/count/
  * Node Name: `http://localhost:8080/api/users/count/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/picture/
  * Node Name: `http://localhost:8080/api/users/picture/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/v3
  * Node Name: `http://localhost:8080/api/v3`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/
  * Node Name: `http://localhost:8080/api/v3/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/4050810167045936295
  * Node Name: `http://localhost:8080/api/v3/4050810167045936295`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/api-docs/
  * Node Name: `http://localhost:8080/api/v3/api-docs/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/ ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId
  * Node Name: `http://localhost:8080/api/groups/groupId ()({name,description})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/
  * Node Name: `http://localhost:8080/api/groups/groupId/ ()({name,description})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId
  * Node Name: `http://localhost:8080/api/quick-debt/debtId ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/ ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/
  * Node Name: `http://localhost:8080/api/users/ ()({first_name,last_name})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/login/
  * Node Name: `http://localhost:8080/api/auth/login/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/logout/
  * Node Name: `http://localhost:8080/api/auth/logout/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/refresh/
  * Node Name: `http://localhost:8080/api/auth/refresh/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/register/
  * Node Name: `http://localhost:8080/api/auth/register/ ()({first_name,last_name,email,password,phone:{country_code,number}})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users
  * Node Name: `http://localhost:8080/api/debt-between-users ()({purpose,description,currency,amount,my_role,target_user_id})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/
  * Node Name: `http://localhost:8080/api/debt-between-users/ ()({purpose,description,currency,amount,my_role,target_user_id})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/accept-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/accept-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/accept-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/accept-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/decline-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/decline-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/decline-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/decline-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/reject-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/reject-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/reject-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/reject-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/report-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/report-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/report-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/report-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/resend-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/resend-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/resend-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/resend-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/verify-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/verify-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/verify-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/verify-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/receiverId
  * Node Name: `http://localhost:8080/api/friends/receiverId`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/receiverId/
  * Node Name: `http://localhost:8080/api/friends/receiverId/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups
  * Node Name: `http://localhost:8080/api/groups ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/
  * Node Name: `http://localhost:8080/api/groups/ ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/group-debt
  * Node Name: `http://localhost:8080/api/groups/group-debt ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/group-debt/
  * Node Name: `http://localhost:8080/api/groups/group-debt/ ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members
  * Node Name: `http://localhost:8080/api/groups/groupId/members ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members/
  * Node Name: `http://localhost:8080/api/groups/groupId/members/ ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/
  * Node Name: `http://localhost:8080/api/quick-debt/ ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/settle
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/settle/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture/
  * Node Name: `http://localhost:8080/api/users/upload-picture/ ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `500`
  * Other Info: ``


Instances: 97

### Solution



### Reference



#### CWE Id: [ 388 ](https://cwe.mitre.org/data/definitions/388.html)


#### WASC Id: 20

#### Source ID: 4

### [ Application Error Disclosure ](https://www.zaproxy.org/docs/alerts/90022/)



##### Low (Medium)

### Description

This page contains an error/warning message that may disclose sensitive information like the location of the file that produced the unhandled exception. This information can be used to launch further attacks against the web application. The alert could be a false positive if the error message is found inside a documentation page.

* URL: http://localhost:8080/api/debt-between-users%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/debt-between-users (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups/groupId/members (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users
  * Node Name: `http://localhost:8080/api/debt-between-users ()({purpose,description,currency,amount,my_role,target_user_id})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/verify-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/verify-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/receiverId
  * Node Name: `http://localhost:8080/api/friends/receiverId`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups
  * Node Name: `http://localhost:8080/api/groups ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/group-debt
  * Node Name: `http://localhost:8080/api/groups/group-debt ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members
  * Node Name: `http://localhost:8080/api/groups/groupId/members ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/settle
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `HTTP/1.1 500`
  * Other Info: ``


Instances: 12

### Solution

Review the source code of this page. Implement custom error pages. Consider implementing a mechanism to provide a unique error reference/identifier to the client (browser) while logging the details on the server side and not exposing them to the user.

### Reference



#### CWE Id: [ 550 ](https://cwe.mitre.org/data/definitions/550.html)


#### WASC Id: 13

#### Source ID: 3

### [ Cookie without SameSite Attribute ](https://www.zaproxy.org/docs/alerts/10054/)



##### Low (Medium)

### Description

A cookie has been set without the SameSite attribute, which means that the cookie can be sent as a result of a 'cross-site' request. The SameSite attribute is an effective counter measure to cross-site request forgery, cross-site script inclusion, and timing attacks.

* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `Set-Cookie: JSESSIONID`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `Set-Cookie: JSESSIONID`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/api-docs
  * Node Name: `http://localhost:8080/api/v3/api-docs`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `Set-Cookie: JSESSIONID`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `Set-Cookie: JSESSIONID`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `Set-Cookie: JSESSIONID`
  * Other Info: ``

Instances: Systemic


### Solution

Ensure that the SameSite attribute is set to either 'lax' or ideally 'strict' for all cookies.

### Reference


* [ https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-cookie-same-site ](https://datatracker.ietf.org/doc/html/draft-ietf-httpbis-cookie-same-site)


#### CWE Id: [ 1275 ](https://cwe.mitre.org/data/definitions/1275.html)


#### WASC Id: 13

#### Source ID: 3

### [ Cross-Origin-Resource-Policy Header Missing or Invalid ](https://www.zaproxy.org/docs/alerts/90004/)



##### Low (Medium)

### Description

Cross-Origin-Resource-Policy header is an opt-in header designed to counter side-channels attacks like Spectre. Resource should be specifically set as shareable amongst different origins.

* URL: http://localhost:8080/api/profile
  * Node Name: `http://localhost:8080/api/profile`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://localhost:8080/api/users/count
  * Node Name: `http://localhost:8080/api/users/count`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://localhost:8080/api/v3/api-docs
  * Node Name: `http://localhost:8080/api/v3/api-docs`
  * Method: `GET`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://localhost:8080/api/users
  * Node Name: `http://localhost:8080/api/users ()({first_name,last_name})`
  * Method: `PATCH`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``
* URL: http://localhost:8080/api/auth/logout
  * Node Name: `http://localhost:8080/api/auth/logout`
  * Method: `POST`
  * Parameter: `Cross-Origin-Resource-Policy`
  * Attack: ``
  * Evidence: ``
  * Other Info: ``

Instances: Systemic


### Solution

Ensure that the application/web server sets the Cross-Origin-Resource-Policy header appropriately, and that it sets the Cross-Origin-Resource-Policy header to 'same-origin' for all web pages.
'same-site' is considered as less secured and should be avoided.
If resources must be shared, set the header to 'cross-origin'.
If possible, ensure that the end user uses a standards-compliant and modern web browser that supports the Cross-Origin-Resource-Policy header (https://caniuse.com/mdn-http_headers_cross-origin-resource-policy).

### Reference


* [ https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy ](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)


#### CWE Id: [ 693 ](https://cwe.mitre.org/data/definitions/693.html)


#### WASC Id: 14

#### Source ID: 3

### [ Timestamp Disclosure - Unix ](https://www.zaproxy.org/docs/alerts/10096/)



##### Low (Low)

### Description

A timestamp was disclosed by the application/web server. - Unix

* URL: http://localhost:8080/api/profile
  * Node Name: `http://localhost:8080/api/profile`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `1796606739`
  * Other Info: `1796606739, which evaluates to: 2026-12-07 01:25:39.`


Instances: 1

### Solution

Manually confirm that the timestamp data is not sensitive, and that the data cannot be aggregated to disclose exploitable patterns.

### Reference


* [ https://cwe.mitre.org/data/definitions/200.html ](https://cwe.mitre.org/data/definitions/200.html)


#### CWE Id: [ 497 ](https://cwe.mitre.org/data/definitions/497.html)


#### WASC Id: 13

#### Source ID: 3

### [ Unexpected Content-Type was returned ](https://www.zaproxy.org/docs/alerts/100001/)



##### Low (High)

### Description

A Content-Type of image/jpeg was returned by the server.
This is not one of the types expected to be returned by an API.
Raised by the 'Alert on Unexpected Content Types' script

* URL: http://localhost:8080
  * Node Name: `http://localhost:8080`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/
  * Node Name: `http://localhost:8080/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/3311714301909804165
  * Node Name: `http://localhost:8080/3311714301909804165`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/qr
  * Node Name: `http://localhost:8080/api/friends/qr`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `image/jpeg`
  * Other Info: ``
* URL: http://localhost:8080/computeMetadata/v1/
  * Node Name: `http://localhost:8080/computeMetadata/v1/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/latest/meta-data/
  * Node Name: `http://localhost:8080/latest/meta-data/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/metadata/instance
  * Node Name: `http://localhost:8080/metadata/instance ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/metadata/v1
  * Node Name: `http://localhost:8080/metadata/v1 ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/opc/v1/instance/
  * Node Name: `http://localhost:8080/opc/v1/instance/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/opc/v2/instance/
  * Node Name: `http://localhost:8080/opc/v2/instance/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``
* URL: http://localhost:8080/openstack/latest/meta_data.json
  * Node Name: `http://localhost:8080/openstack/latest/meta_data.json ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
  * Other Info: ``


Instances: 11

### Solution



### Reference




#### Source ID: 4

### [ A Client Error response code was returned by the server ](https://www.zaproxy.org/docs/alerts/100000/)



##### Informational (High)

### Description

A response code of 400 was returned by the server.
This may indicate that the application is failing to handle unexpected input correctly.
Raised by the 'Alert on HTTP Response Code Error' script

* URL: http://localhost:8080
  * Node Name: `http://localhost:8080`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/
  * Node Name: `http://localhost:8080/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/3311714301909804165
  * Node Name: `http://localhost:8080/3311714301909804165`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile/2652660655617606599
  * Node Name: `http://localhost:8080/api/files/image/profile/2652660655617606599`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile/filename
  * Node Name: `http://localhost:8080/api/files/image/profile/filename`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/qr/
  * Node Name: `http://localhost:8080/api/friends/qr/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/picture
  * Node Name: `http://localhost:8080/api/users/picture`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/users
  * Node Name: `http://localhost:8080/api/users ()({first_name,last_name})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `400`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/login
  * Node Name: `http://localhost:8080/api/auth/login ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/refresh
  * Node Name: `http://localhost:8080/api/auth/refresh`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/register
  * Node Name: `http://localhost:8080/api/auth/register ()({first_name,last_name,email,password,phone:{country_code,number}})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `400`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `400`
  * Other Info: ``
* URL: http://localhost:8080/computeMetadata/v1/
  * Node Name: `http://localhost:8080/computeMetadata/v1/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/latest/meta-data/
  * Node Name: `http://localhost:8080/latest/meta-data/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/metadata/instance
  * Node Name: `http://localhost:8080/metadata/instance ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/metadata/v1
  * Node Name: `http://localhost:8080/metadata/v1 ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/opc/v1/instance/
  * Node Name: `http://localhost:8080/opc/v1/instance/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/opc/v2/instance/
  * Node Name: `http://localhost:8080/opc/v2/instance/ ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/openstack/latest/meta_data.json
  * Node Name: `http://localhost:8080/openstack/latest/meta_data.json ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``


Instances: 19

### Solution



### Reference



#### CWE Id: [ 388 ](https://cwe.mitre.org/data/definitions/388.html)


#### WASC Id: 20

#### Source ID: 4

### [ Authentication Request Identified ](https://www.zaproxy.org/docs/alerts/10111/)



##### Informational (High)

### Description

The given request has been identified as an authentication request. The 'Other Info' field contains a set of key=value lines which identify any relevant fields. If the request is in a context which has an Authentication Method set to "Auto-Detect" then this rule will change the authentication to match the request identified.

* URL: http://localhost:8080/api/auth/login
  * Node Name: `http://localhost:8080/api/auth/login ()({email,password})`
  * Method: `POST`
  * Parameter: `email`
  * Attack: ``
  * Evidence: `password`
  * Other Info: `userParam=email
userValue=zaproxy@example.com
passwordParam=password`


Instances: 1

### Solution

This is an informational alert rather than a vulnerability and so there is nothing to fix.

### Reference


* [ https://www.zaproxy.org/docs/desktop/addons/authentication-helper/auth-req-id/ ](https://www.zaproxy.org/docs/desktop/addons/authentication-helper/auth-req-id/)



#### Source ID: 3

### [ Non-Storable Content ](https://www.zaproxy.org/docs/alerts/10049/)



##### Informational (Medium)

### Description

The response contents are not storable by caching components such as proxy servers. If the response does not contain sensitive, personal or user-specific information, it may benefit from being stored and cached, to improve performance.

* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-store`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-store`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/api-docs
  * Node Name: `http://localhost:8080/api/v3/api-docs`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-store`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-store`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `no-store`
  * Other Info: ``

Instances: Systemic


### Solution

The content may be marked as storable by ensuring that the following conditions are satisfied:
The request method must be understood by the cache and defined as being cacheable ("GET", "HEAD", and "POST" are currently defined as cacheable)
The response status code must be understood by the cache (one of the 1XX, 2XX, 3XX, 4XX, or 5XX response classes are generally understood)
The "no-store" cache directive must not appear in the request or response header fields
For caching by "shared" caches such as "proxy" caches, the "private" response directive must not appear in the response
For caching by "shared" caches such as "proxy" caches, the "Authorization" header field must not appear in the request, unless the response explicitly allows it (using one of the "must-revalidate", "public", or "s-maxage" Cache-Control response directives)
In addition to the conditions above, at least one of the following conditions must also be satisfied by the response:
It must contain an "Expires" header field
It must contain a "max-age" response directive
For "shared" caches such as "proxy" caches, it must contain a "s-maxage" response directive
It must contain a "Cache Control Extension" that allows it to be cached
It must have a status code that is defined as cacheable by default (200, 203, 204, 206, 300, 301, 404, 405, 410, 414, 501).

### Reference


* [ https://datatracker.ietf.org/doc/html/rfc7234 ](https://datatracker.ietf.org/doc/html/rfc7234)
* [ https://datatracker.ietf.org/doc/html/rfc7231 ](https://datatracker.ietf.org/doc/html/rfc7231)
* [ https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html ](https://www.w3.org/Protocols/rfc2616/rfc2616-sec13.html)


#### CWE Id: [ 524 ](https://cwe.mitre.org/data/definitions/524.html)


#### WASC Id: 13

#### Source ID: 3

### [ Session Management Response Identified ](https://www.zaproxy.org/docs/alerts/10112/)



##### Informational (Medium)

### Description

The given response has been identified as containing a session management token. The 'Other Info' field contains a set of header tokens that can be used in the Header Based Session Management Method. If the request is in a context which has a Session Management Method set to "Auto-Detect" then this rule will change the session management to use the tokens identified.

* URL: http://localhost:8080/api/debt-between-users%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/debt-between-users (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/groups/groupId/members%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups/groupId/members (cursor,limit)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/v3/api-docs
  * Node Name: `http://localhost:8080/api/v3/api-docs`
  * Method: `GET`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/friends/receiverId
  * Node Name: `http://localhost:8080/api/friends/receiverId`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/groups
  * Node Name: `http://localhost:8080/api/groups ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/groups/group-debt
  * Node Name: `http://localhost:8080/api/groups/group-debt ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/groups/groupId/members
  * Node Name: `http://localhost:8080/api/groups/groupId/members ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/quick-debt/debtId/settle
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: `JSESSIONID`
  * Attack: ``
  * Evidence: `JSESSIONID`
  * Other Info: `cookie:JSESSIONID`


Instances: 12

### Solution

This is an informational alert rather than a vulnerability and so there is nothing to fix.

### Reference


* [ https://www.zaproxy.org/docs/desktop/addons/authentication-helper/session-mgmt-id/ ](https://www.zaproxy.org/docs/desktop/addons/authentication-helper/session-mgmt-id/)



#### Source ID: 3


