# ZAP Scanning Report

ZAP by [Checkmarx](https://checkmarx.com/).


## Summary of Alerts

| Risk Level | Number of Alerts |
| --- | --- |
| High | 0 |
| Medium | 0 |
| Low | 3 |
| Informational | 3 |




## Insights

| Level | Reason | Site | Description | Statistic |
| --- | --- | --- | --- | --- |
| Medium | Exceeded High | http://localhost:8080 | Percentage of responses with status code 4xx | 98 % |
| Info | Informational | http://localhost:8080 | Percentage of responses with status code 2xx | 1 % |
| Info | Informational | http://localhost:8080 | Percentage of responses with status code 5xx | 1 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with content type application/json | 20 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with content type text/html | 7 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method DELETE | 1 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method GET | 55 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method PATCH | 6 % |
| Info | Informational | http://localhost:8080 | Percentage of endpoints with method POST | 36 % |
| Info | Informational | http://localhost:8080 | Count of total endpoints | 119    |
| Info | Informational | http://localhost:8080 | Percentage of slow responses | 5 % |







## Alerts

| Name | Risk Level | Number of Instances |
| --- | --- | --- |
| A Server Error response code was returned by the server | Low | 18 |
| Cross-Origin-Resource-Policy Header Missing or Invalid | Low | 2 |
| Unexpected Content-Type was returned | Low | 10 |
| A Client Error response code was returned by the server | Informational | 100 |
| Authentication Request Identified | Informational | 1 |
| Non-Storable Content | Informational | Systemic |




## Alert Detail



### [ A Server Error response code was returned by the server ](https://www.zaproxy.org/docs/alerts/100000/)



##### Low (High)

### Description

A response code of 500 was returned by the server.
This may indicate that the application is failing to handle unexpected input correctly.
Raised by the 'Alert on HTTP Response Code Error' script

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
* URL: http://localhost:8080/api/auth/1776434319018689258
  * Node Name: `http://localhost:8080/api/auth/1776434319018689258`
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
* URL: http://localhost:8080/api/files/8760085867142012502
  * Node Name: `http://localhost:8080/api/files/8760085867142012502`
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
* URL: http://localhost:8080/api/files/image/8331286008931967974
  * Node Name: `http://localhost:8080/api/files/image/8331286008931967974`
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
* URL: http://localhost:8080/api/v3/api-docs/
  * Node Name: `http://localhost:8080/api/v3/api-docs/`
  * Method: `GET`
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


Instances: 18

### Solution



### Reference



#### CWE Id: [ 388 ](https://cwe.mitre.org/data/definitions/388.html)


#### WASC Id: 20

#### Source ID: 4

### [ Cross-Origin-Resource-Policy Header Missing or Invalid ](https://www.zaproxy.org/docs/alerts/90004/)



##### Low (Medium)

### Description

Cross-Origin-Resource-Policy header is an opt-in header designed to counter side-channels attacks like Spectre. Resource should be specifically set as shareable amongst different origins.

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


Instances: 2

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

### [ Unexpected Content-Type was returned ](https://www.zaproxy.org/docs/alerts/100001/)



##### Low (High)

### Description

A Content-Type of text/html was returned by the server.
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
* URL: http://localhost:8080/2186486018196607115
  * Node Name: `http://localhost:8080/2186486018196607115`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `text/html`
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


Instances: 10

### Solution



### Reference




#### Source ID: 4

### [ A Client Error response code was returned by the server ](https://www.zaproxy.org/docs/alerts/100000/)



##### Informational (High)

### Description

A response code of 401 was returned by the server.
This may indicate that the application is failing to handle unexpected input correctly.
Raised by the 'Alert on HTTP Response Code Error' script

* URL: http://localhost:8080/api/friends/friendId
  * Node Name: `http://localhost:8080/api/friends/friendId`
  * Method: `DELETE`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/friendId/
  * Node Name: `http://localhost:8080/api/friends/friendId/`
  * Method: `DELETE`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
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
* URL: http://localhost:8080/2186486018196607115
  * Node Name: `http://localhost:8080/2186486018196607115`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/
  * Node Name: `http://localhost:8080/api/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/7338904670041633588
  * Node Name: `http://localhost:8080/api/7338904670041633588`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users
  * Node Name: `http://localhost:8080/api/debt-between-users`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/debt-between-users (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/
  * Node Name: `http://localhost:8080/api/debt-between-users/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/383360435817330426
  * Node Name: `http://localhost:8080/api/debt-between-users/383360435817330426`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/1699403469596222177
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/1699403469596222177`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/files/image/profile/4870997484738624481
  * Node Name: `http://localhost:8080/api/files/image/profile/4870997484738624481`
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
* URL: http://localhost:8080/api/friends
  * Node Name: `http://localhost:8080/api/friends`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/friends (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/
  * Node Name: `http://localhost:8080/api/friends/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/4909967745181549146
  * Node Name: `http://localhost:8080/api/friends/4909967745181549146`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/qr
  * Node Name: `http://localhost:8080/api/friends/qr`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/qr/
  * Node Name: `http://localhost:8080/api/friends/qr/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search%3Ffield=NAME&query=ZAP&limit=10
  * Node Name: `http://localhost:8080/api/friends/search (field,limit,query)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/search/
  * Node Name: `http://localhost:8080/api/friends/search/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups
  * Node Name: `http://localhost:8080/api/groups`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups%3Flimit=5&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/
  * Node Name: `http://localhost:8080/api/groups/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/3057255601634141883
  * Node Name: `http://localhost:8080/api/groups/3057255601634141883`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId
  * Node Name: `http://localhost:8080/api/groups/groupId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/
  * Node Name: `http://localhost:8080/api/groups/groupId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/1767613745982332317
  * Node Name: `http://localhost:8080/api/groups/groupId/1767613745982332317`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/debts%3Flimit=10&cursor=cursor&role=role&status=status
  * Node Name: `http://localhost:8080/api/groups/groupId/debts (cursor,limit,role,status)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/debts/
  * Node Name: `http://localhost:8080/api/groups/groupId/debts/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members%3Flimit=10&cursor=cursor
  * Node Name: `http://localhost:8080/api/groups/groupId/members (cursor,limit)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members/
  * Node Name: `http://localhost:8080/api/groups/groupId/members/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/profile
  * Node Name: `http://localhost:8080/api/profile`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/profile/
  * Node Name: `http://localhost:8080/api/profile/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt%3Flimit=10&cursor=cursor&role=role
  * Node Name: `http://localhost:8080/api/quick-debt (cursor,limit,role)`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/
  * Node Name: `http://localhost:8080/api/quick-debt/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/4106687615080932646
  * Node Name: `http://localhost:8080/api/quick-debt/4106687615080932646`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId
  * Node Name: `http://localhost:8080/api/quick-debt/debtId`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/115391162674277980
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/115391162674277980`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users
  * Node Name: `http://localhost:8080/api/users`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/
  * Node Name: `http://localhost:8080/api/users/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/1336892727478497
  * Node Name: `http://localhost:8080/api/users/1336892727478497`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/count/
  * Node Name: `http://localhost:8080/api/users/count/`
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
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/picture/
  * Node Name: `http://localhost:8080/api/users/picture/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/v3
  * Node Name: `http://localhost:8080/api/v3`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/
  * Node Name: `http://localhost:8080/api/v3/`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/v3/4419333578028880010
  * Node Name: `http://localhost:8080/api/v3/4419333578028880010`
  * Method: `GET`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/ ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId
  * Node Name: `http://localhost:8080/api/groups/groupId ()({name,description})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/
  * Node Name: `http://localhost:8080/api/groups/groupId/ ()({name,description})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId
  * Node Name: `http://localhost:8080/api/quick-debt/debtId ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/ ()({new_purpose,new_description,new_currency,new_amount})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users
  * Node Name: `http://localhost:8080/api/users ()({first_name,last_name})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/
  * Node Name: `http://localhost:8080/api/users/ ()({first_name,last_name})`
  * Method: `PATCH`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/login
  * Node Name: `http://localhost:8080/api/auth/login ()({email,password})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `404`
  * Other Info: ``
* URL: http://localhost:8080/api/auth/logout
  * Node Name: `http://localhost:8080/api/auth/logout`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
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
* URL: http://localhost:8080/api/debt-between-users
  * Node Name: `http://localhost:8080/api/debt-between-users ()({purpose,description,currency,amount,my_role,target_user_id})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/
  * Node Name: `http://localhost:8080/api/debt-between-users/ ()({purpose,description,currency,amount,my_role,target_user_id})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/accept-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/accept-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/accept-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/accept-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/decline-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/decline-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/decline-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/decline-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/reject-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/reject-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/reject-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/reject-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/report-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/report-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/report-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/report-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/resend-debt
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/resend-debt`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/resend-debt/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/resend-debt/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/verify-payment
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/verify-payment`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/debt-between-users/debtId/verify-payment/
  * Node Name: `http://localhost:8080/api/debt-between-users/debtId/verify-payment/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/receiverId
  * Node Name: `http://localhost:8080/api/friends/receiverId`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/friends/receiverId/
  * Node Name: `http://localhost:8080/api/friends/receiverId/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups
  * Node Name: `http://localhost:8080/api/groups ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/
  * Node Name: `http://localhost:8080/api/groups/ ()({name,description,members:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/group-debt
  * Node Name: `http://localhost:8080/api/groups/group-debt ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/group-debt/
  * Node Name: `http://localhost:8080/api/groups/group-debt/ ()({group_id,purpose,description,currency,debtors:[{debtor_id,amount}]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members
  * Node Name: `http://localhost:8080/api/groups/groupId/members ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/groups/groupId/members/
  * Node Name: `http://localhost:8080/api/groups/groupId/members/ ()({new_member_ids:[]})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt
  * Node Name: `http://localhost:8080/api/quick-debt ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/
  * Node Name: `http://localhost:8080/api/quick-debt/ ()({purpose,description,currency,amount,my_role,target_user_name})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/settle
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/quick-debt/debtId/settle/
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle/`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture
  * Node Name: `http://localhost:8080/api/users/upload-picture ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
  * Other Info: ``
* URL: http://localhost:8080/api/users/upload-picture/
  * Node Name: `http://localhost:8080/api/users/upload-picture/ ()({picture})`
  * Method: `POST`
  * Parameter: ``
  * Attack: ``
  * Evidence: `401`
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


Instances: 100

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
* URL: http://localhost:8080/api/quick-debt/debtId/settle
  * Node Name: `http://localhost:8080/api/quick-debt/debtId/settle`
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


