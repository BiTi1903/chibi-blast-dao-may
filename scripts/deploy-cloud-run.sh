#!/usr/bin/env bash
# Run in an authenticated Cloud Shell from a clean checkout.
set -euo pipefail
cd "$(dirname "$0")/.."
service=game-3anhem
target=(--project=crested-ability-k3x0l --region=asia-south1)
command -v gcloud >/dev/null || { echo 'Cần Google Cloud CLI trong môi trường đã được xác thực.' >&2; exit 1; }
git diff --quiet HEAD -- || { echo 'Hãy dùng bản checkout sạch.' >&2; exit 1; }
sha=$(git rev-parse HEAD)
tag="check-${sha:0:10}"
check_main(){
 if [[ ${GITHUB_ACTIONS:-} == true ]]; then
  [[ $sha == "$GITHUB_SHA" && $GITHUB_REF == refs/heads/main &&
     $(git ls-remote https://github.com/BiTi1903/chibi-blast-dao-may.git refs/heads/main | cut -f1) == "$sha" ]] ||
    { echo 'Đã có thay đổi trên main. Dừng phát hành bản cũ.' >&2; exit 1; }
 fi
}
check_main
describe(){ gcloud run services describe "$service" "${target[@]}" --format=json; }
previous=$(describe | node -p 'const {status}=JSON.parse(require("fs").readFileSync(0)); const live=status.traffic.filter(t=>t.percent>0); if(live.length!==1)throw Error("Kiểm tra phân bổ lưu lượng hiện có trước"); live[0].revisionName')
echo "Bản đang chạy $previous. Quán cũ chỉ có trong bộ nhớ tạm của bản trước có thể mất khi chuyển phiên bản."
case "${1:-}" in
 --image)
  registry=asia-south1-docker.pkg.dev
  repository="$registry/crested-ability-k3x0l/chibi-releases/$service"
  gcloud auth configure-docker "$registry" --quiet
  docker tag "chibi:$sha" "$repository:$sha"
  docker push "$repository:$sha"
  image=$(docker image inspect "$repository:$sha" --format '{{range .RepoDigests}}{{println .}}{{end}}' |
          grep -F "$repository@sha256:" | head -1)
  [[ "$image" == "$repository@"* && ${image##*@} =~ ^sha256:[a-f0-9]{64}$ ]] || exit 1
  source_flag="--image=$image" ;;
 '')
  # A manual Cloud Shell release does not require a local container engine.
  stage=$(mktemp -d)
  git archive "$sha" -- .gcloudignore package.json package-lock.json server.mjs firestore.mjs public worker drizzle scripts | tar -x -C "$stage"
  source_flag="--source=$stage" ;;
 *) echo 'Chỉ hỗ trợ --image hoặc chạy không có tham số.' >&2; exit 2 ;;
esac
gcloud run deploy "$service" "${target[@]}" "$source_flag" --no-traffic --tag="$tag" --quiet
candidate=$(describe | node -p 'const {status}=JSON.parse(require("fs").readFileSync(0));const t=status.traffic.find(t=>t.tag===process.argv[1]); if(!t?.url||!t.revisionName)throw Error("Chưa có bản thử"); [t.url,t.revisionName].join(" ")' "$tag")
read -r url revision <<< "$candidate"
check_api(){
 # Cloud Run may intercept /healthz. The room API runs only after storage restore.
 curl -fsS --retry 3 --max-time 45 -H 'Content-Type: application/json' -d '{"op":"capabilities"}' "$1/api/room" |
 node -e 'const v=JSON.parse(require("fs").readFileSync(0)); if(v.protocol!==2||!v.roomChat||!v.aimPitch||!v.frameDelta||!v.kitchenSync)throw Error("API chưa sẵn sàng")'
}
check_api "$url"
# Do not supersede another operator's deployment.
check_main
describe | node -e 'const s=JSON.parse(require("fs").readFileSync(0)).status; if(!s.traffic.some(t=>t.percent===100&&t.revisionName===process.argv[1])||s.latestReadyRevisionName!==process.argv[2])process.exit(1)' "$previous" "$revision"
gcloud run services update-traffic "$service" "${target[@]}" --to-revisions="$revision=100" --remove-tags="$tag" --quiet
check_api https://game-3anhem-646790841215.asia-south1.run.app
echo "Đã triển khai $sha trên $revision. Phiên bản trước là $previous."
