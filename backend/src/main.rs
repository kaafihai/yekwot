use axum::{
    Router,
    body::Bytes,
    extract::{Request, State},
    http::{StatusCode, header},
    middleware::{self, Next},
    response::Response,
    routing::{get, post},
};

#[derive(Clone)]
pub struct Config {
    pub port: u16,

    pub listmonk_base_url: String,
    pub listmonk_auth_token: String,

    pub zitadel_base_url: String,
    pub zitadel_client_id: String,
    pub zitadel_client_secret: String,
}

fn load_config() -> Config {
    dotenv::dotenv().ok();

    let port = std::env::var("PORT")
        .unwrap_or_else(|_| "8000".to_string())
        .parse::<u16>()
        .expect("PORT must be a valid u16");

    // TODO: use expect instead of unwrap for required vars
    let listmonk_base_url = std::env::var("LISTMONK_BASE_URL").expect("config: missing env var LISTMONK_BASE_URL");
    let listmonk_api_user = std::env::var("LISTMONK_API_USER").expect("config: missing env var LISTMONK_API_USER");
    let listmonk_api_key = std::env::var("LISTMONK_API_KEY").unwrap();
    let listmonk_auth_token = format!("{}:{}", listmonk_api_user, listmonk_api_key);

    let zitadel_base_url = std::env::var("ZITADEL_BASE_URL").unwrap();
    let zitadel_client_id = std::env::var("ZITADEL_CLIENT_ID").unwrap();
    let zitadel_client_secret = std::env::var("ZITADEL_CLIENT_SECRET").unwrap();

    Config {
        port,
        listmonk_base_url,
        listmonk_auth_token,
        zitadel_base_url,
        zitadel_client_id,
        zitadel_client_secret,
    }
}

#[tokio::main]
async fn main() {
    let config = load_config();

    let public_router = Router::new().route("/", get(|| async { "Hello, world!" }));

    let admin_router = Router::new()
        .route("/api/listmonk/campaigns", get(listmonk_list_campaigns))
        .route("/api/listmonk/campaigns", post(listmonk_new_campaign))
//        .route("/api/admins", get(list_admins))
        .route_layer(middleware::from_fn_with_state(config.clone(), admin_auth))
        .with_state(config.clone());

    let app = Router::new().merge(public_router).merge(admin_router);

    let listener = tokio::net::TcpListener::bind(format!("127.0.0.1:{0}", config.port))
        .await
        .unwrap();

    axum::serve(listener, app).await.unwrap();
}

async fn admin_auth(State(config): State<Config>, req: Request, next: Next) -> Result<Response, StatusCode> {
    let auth_header = req
        .headers()
        .get(header::AUTHORIZATION)
        .and_then(|header| header.to_str().ok());

    let auth_header = if let Some(auth_header) = auth_header {
        auth_header
    } else {
        return Err(StatusCode::UNAUTHORIZED);
    };

    match auth_header.split_once(" ") {
        Some(("token", token)) =>
            if zitadel_introspect(config, token).await {
                Ok(next.run(req).await)
            } else { Err(StatusCode::UNAUTHORIZED) }
        _ => Err(StatusCode::UNAUTHORIZED)
    }
}

async fn listmonk_proxy_request(
    config: Config,
    method: reqwest::Method,
    route: &str,
    json: Option<serde_json::value::Value>
) -> (StatusCode, Bytes) {
    let client = reqwest::Client::builder()
        .build()
        .unwrap();

    let url = format!("{0}{route}", config.listmonk_base_url);

    let mut request = client
        .request(method, url)
        .header(header::AUTHORIZATION, format!("token {0}", config.listmonk_auth_token));

    if let Some(json) = json {
        request = request.header(header::CONTENT_TYPE, "application/json").json(&json)
    };

    let res = request.send().await.unwrap();

    (res.status(), res.bytes().await.unwrap())
}

async fn listmonk_list_campaigns(State(config): State<Config>) -> (StatusCode, Bytes) {
    listmonk_proxy_request(
        config,
        reqwest::Method::GET, 
        "/api/campaigns?page=1&per_page=all",
        None,
    ).await
}

async fn listmonk_new_campaign(State(config): State<Config>, body: Bytes) -> (StatusCode, Bytes) {
    listmonk_proxy_request(
        config,
        reqwest::Method::POST,
        "/api/campaigns",
        serde_json::from_slice(body.as_ref()).unwrap()
    ).await
}

// async fn list_admins() {
//     let url = format!("{zitadel_base_url}/v2/users");
//     let client = reqwest::Client::new();
// 
//     let res = client
//         .post(url)
//         .headers(header::AUTHORIZATION, ZITADEL_AUTH_TOKEN)
// }

async fn zitadel_introspect(config: Config, token: &str) -> bool {
    let url = format!("{0}/oauth/v2/introspect", config.zitadel_base_url);
    let json = serde_json::json!({"token": token});
    let client = reqwest::Client::new();

    let basic_auth = base64::encode(
        format!("{}:{}", config.zitadel_client_id, config.zitadel_client_secret)
    );
    let res = client.post(url)
        .header(header::CONTENT_TYPE, "application/json")
        .header(header::AUTHORIZATION, format!(
            "Basic {basic_auth}",
        ))
        .json(&json)
        .send()
        .await
        .unwrap();

    res.status() == reqwest::StatusCode::OK
}

async fn zitadel_request(config: Config, token: &str, method: reqwest::Method, route: &str, json: Option<serde_json::value::Value>) -> reqwest::Response {
    let client = reqwest::Client::builder()
        .build()
        .unwrap();

    let url = format!("{0}{route}", config.zitadel_base_url);

    let mut request = client
        .request(method, url)
        .header(header::ACCEPT, "application/json")
        .header(header::AUTHORIZATION, format!("Bearer {token}"));

    if let Some(json) = json {
        request = request.header(header::CONTENT_TYPE, "application/json").json(&json)
    };

    request.send().await.unwrap()
}
