import { ProfileData } from '../types';

const VIDEO_DISCIPLINE_RE =
  /cine|film|video|direct|color|grad|edit|motion|sound|reel|영상|연출|촬영|편집|색보정|사운드/i;
const PHOTO_DISCIPLINE_RE =
  /photo|still|arch|portrait|print|curation|gallery|light|사진|스틸|인물|공간|프린트|아카이브|기록/i;

const VIDEO_TOOL_RE =
  /davinci|resolve|premiere|after effects|final cut|blender|cinema|avid|pro tools|nuke|red|arri|sony fx|영상|편집/i;
const PHOTO_TOOL_RE =
  /capture one|lightroom|photoshop|hasselblad|leica|phocus|fotos|film|camera|raw|사진|라이트룸|포토샵/i;

export function getSplitProfileParts(profile: ProfileData) {
  const hasExplicitVideoD = Boolean(profile.videoDisciplines && profile.videoDisciplines.length > 0);
  const hasExplicitPhotoD = Boolean(profile.photoDisciplines && profile.photoDisciplines.length > 0);
  const hasExplicitVideoT = Boolean(profile.videoTools && profile.videoTools.length > 0);
  const hasExplicitPhotoT = Boolean(profile.photoTools && profile.photoTools.length > 0);

  let videoDisciplines = hasExplicitVideoD ? profile.videoDisciplines! : [];
  let photoDisciplines = hasExplicitPhotoD ? profile.photoDisciplines! : [];

  if (!hasExplicitVideoD && !hasExplicitPhotoD) {
    const vd: string[] = [];
    const pd: string[] = [];
    profile.disciplines.forEach((item) => {
      if (PHOTO_DISCIPLINE_RE.test(item) && !VIDEO_DISCIPLINE_RE.test(item)) {
        pd.push(item);
      } else if (VIDEO_DISCIPLINE_RE.test(item) && !PHOTO_DISCIPLINE_RE.test(item)) {
        vd.push(item);
      } else if (PHOTO_DISCIPLINE_RE.test(item)) {
        pd.push(item);
      } else {
        vd.push(item);
      }
    });
    videoDisciplines = vd;
    photoDisciplines = pd;
  }

  let videoTools = hasExplicitVideoT ? profile.videoTools! : [];
  let photoTools = hasExplicitPhotoT ? profile.photoTools! : [];

  if (!hasExplicitVideoT && !hasExplicitPhotoT) {
    const vt: string[] = [];
    const pt: string[] = [];
    profile.software.forEach((item) => {
      if (PHOTO_TOOL_RE.test(item) && !VIDEO_TOOL_RE.test(item)) {
        pt.push(item);
      } else if (VIDEO_TOOL_RE.test(item) && !PHOTO_TOOL_RE.test(item)) {
        vt.push(item);
      } else if (PHOTO_TOOL_RE.test(item)) {
        pt.push(item);
      } else {
        vt.push(item);
      }
    });
    videoTools = vt;
    photoTools = pt;
  }

  return {
    videoDisciplines,
    videoTools,
    photoDisciplines,
    photoTools,
  };
}
